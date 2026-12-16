import { createHash } from "node:crypto"
import { Redis } from "@upstash/redis"
import { OFFICIAL_NOTICE_RECORDS, type OfficialNoticeRecord } from "@/lib/home-notice-data"

const SOURCE_PREFIX = "apexbytes:eservice-update-review:source"
const PUBLIC_UPDATES_KEY = "apexbytes:eservice-notice-updates"
const MAX_PUBLIC_UPDATES = 60
const DEFAULT_PUBLIC_UPDATE_LIMIT = 20
const MAX_SOURCE_BYTES = 5 * 1024 * 1024
const MAX_EXCERPT_LENGTH = 3_000
const FETCH_TIMEOUT_MS = 12_000
const NOTICE_RETENTION_DAYS = 30
const OFFICIAL_HOSTS = ["gov.za", "nsfas.org.za", "sars.gov.za", "dpsa.gov.za", "sassa.gov.za"]

const CATALOG_ITEMS_BY_NOTICE: Record<string, string[]> = {
  "nsfas-2027-funding-applications-update-2026-12-10": [
    "NSFAS Funding Status Check",
    "NSFAS Funding Application",
    "NSFAS Funding Appeal",
  ],
  "sars-facial-biometric-verification-2026-12": [
    "SARS Registration & eFiling Setup",
    "SARS Enquiry, Statement or Profile Update",
  ],
  "dpsa-circular-44-2026-12-04": ["Government Job / DPSA Application"],
  "home-affairs-smart-id-naturalised-permanent-residents-2026-12-04": [
    "Potential Home Affairs Smart ID service entry (not currently in the catalog)",
  ],
  "home-affairs-smart-id-bank-branches-2026-12-02": [
    "Potential Home Affairs Smart ID service entry (not currently in the catalog)",
  ],
  "sars-trust-itr12t-returns-2027-01": ["Tax, VAT or PAYE Return Filing"],
  "nsfas-nplus-appeal-propensity-form": ["NSFAS Funding Appeal"],
  "sars-practitioner-organisation-2fa-2026-11": [
    "SARS Registration & eFiling Setup",
    "SARS Enquiry, Statement or Profile Update",
  ],
  "sars-deferral-payment-methods-2026-11": ["SARS Enquiry, Statement or Profile Update"],
  "sars-online-estate-queries-2026-11": ["SARS Enquiry, Statement or Profile Update"],
  "sassa-declare-changes-2026": [
    "SASSA Profile Details Update",
    "SASSA Grant Reapplication",
    "SASSA Grant Application (Other Grants)",
  ],
}

export interface EserviceMonitorSource {
  id: string
  headline: string
  category: string
  sourceLabel: string
  sourceUrl: string
  relatedCatalogItems: string[]
}

export interface EserviceSourceSnapshot {
  contentHash: string
  checkedAt: string
  format: "html" | "pdf" | "other"
  excerpt: string
}

export interface EserviceBellUpdate {
  id: string
  variant: "info"
  category: string
  header: string
  body: string
  sourceLabel: string
  sourceUrl: string
  createdAt: string
}

function isAllowedOfficialSource(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== "https:") return false
    const host = url.hostname.toLowerCase()
    return OFFICIAL_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`))
  } catch {
    return false
  }
}

export function getEserviceMonitorSources(notices: readonly OfficialNoticeRecord[] = OFFICIAL_NOTICE_RECORDS): EserviceMonitorSource[] {
  return notices.flatMap((notice) => {
    if (!notice.sourceUrl || !notice.sourceLabel || !isAllowedOfficialSource(notice.sourceUrl)) return []

    return [{
      id: notice.id,
      headline: notice.header,
      category: notice.category,
      sourceLabel: notice.sourceLabel,
      sourceUrl: notice.sourceUrl,
      relatedCatalogItems: CATALOG_ITEMS_BY_NOTICE[notice.id] ?? ["Review potential eServices catalog impact"],
    }]
  })
}

export function normalizeHtmlText(html: string) {
  return decodeHtmlEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  ).replace(/\s+/g, " ").trim()
}

function decodeHtmlEntities(text: string) {
  return text
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (match, digits: string) => {
      const codePoint = Number(digits)
      return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match
    })
    .replace(/&#x([\da-f]+);/gi, (match, digits: string) => {
      const codePoint = Number.parseInt(digits, 16)
      return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match
    })
}

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  if (!url || !token) throw new Error("Upstash Redis configuration is incomplete.")
  return new Redis({ url, token })
}

async function readResponseBytes(response: Response) {
  const declaredLength = Number(response.headers.get("content-length") ?? 0)
  if (declaredLength > MAX_SOURCE_BYTES) throw new Error("Source exceeds the 5 MB monitor limit.")

  if (!response.body) {
    const bytes = new Uint8Array(await response.arrayBuffer())
    if (bytes.byteLength > MAX_SOURCE_BYTES) throw new Error("Source exceeds the 5 MB monitor limit.")
    return bytes
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_SOURCE_BYTES) {
        await reader.cancel()
        throw new Error("Source exceeds the 5 MB monitor limit.")
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const result = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}

async function fetchSnapshot(source: EserviceMonitorSource): Promise<EserviceSourceSnapshot> {
  const response = await fetch(source.sourceUrl, {
    headers: {
      accept: "text/html,application/pdf;q=0.9,*/*;q=0.5",
      "user-agent": "ApexBytesHub eServices source monitor (+https://www.apexbytes.co.za)",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  })

  if (!response.ok) throw new Error(`Official source returned HTTP ${response.status}.`)
  if (!isAllowedOfficialSource(response.url || source.sourceUrl)) {
    throw new Error("Official source redirected outside the approved government source domains.")
  }

  const bytes = await readResponseBytes(response)
  const contentType = (response.headers.get("content-type") ?? "").toLowerCase()
  const isHtml = contentType.includes("text/html") || /\.html?(?:$|\?)/i.test(source.sourceUrl)
  const isPdf = contentType.includes("application/pdf") || /\.pdf(?:$|\?)/i.test(source.sourceUrl)
  const format: EserviceSourceSnapshot["format"] = isHtml ? "html" : isPdf ? "pdf" : "other"
  const normalizedText = isHtml ? normalizeHtmlText(new TextDecoder().decode(bytes)) : ""
  const digestInput = isHtml ? normalizedText : bytes
  const contentHash = createHash("sha256").update(digestInput).digest("hex")
  const excerpt = isHtml
    ? normalizedText.slice(0, MAX_EXCERPT_LENGTH)
    : isPdf
      ? "Official PDF changed; check the linked source."
      : "Official source changed; check the linked source."

  return { contentHash, checkedAt: new Date().toISOString(), format, excerpt }
}

function parseSnapshot(value: string | null): EserviceSourceSnapshot | null {
  if (!value) return null
  try {
    const parsed = JSON.parse(value) as Partial<EserviceSourceSnapshot>
    if (typeof parsed.contentHash !== "string" || typeof parsed.checkedAt !== "string") return null
    if (parsed.format !== "html" && parsed.format !== "pdf" && parsed.format !== "other") return null
    return {
      contentHash: parsed.contentHash,
      checkedAt: parsed.checkedAt,
      format: parsed.format,
      excerpt: typeof parsed.excerpt === "string" ? parsed.excerpt : "",
    }
  } catch {
    return null
  }
}

export function resolveEserviceNoticeCategory(id: string, sourceUrl: string, category?: unknown) {
  const matchingNotice = OFFICIAL_NOTICE_RECORDS.find((notice) =>
    notice.sourceUrl === sourceUrl || id === notice.id || id.startsWith(`${notice.id}:`),
  )
  if (matchingNotice) return matchingNotice.category
  if (typeof category === "string" && category.trim() && category.trim() !== "Official eServices updates") {
    return category.trim()
  }
  return "Official eServices updates"
}

function parseBellUpdate(value: string): EserviceBellUpdate | null {
  try {
    const parsed = JSON.parse(value) as Partial<EserviceBellUpdate>
    if (typeof parsed.id !== "string" || typeof parsed.header !== "string" || typeof parsed.body !== "string") return null
    if (typeof parsed.sourceUrl !== "string" || !isAllowedOfficialSource(parsed.sourceUrl)) return null
    if (typeof parsed.sourceLabel !== "string" || typeof parsed.createdAt !== "string") return null
    return {
      id: parsed.id,
      variant: "info",
      category: resolveEserviceNoticeCategory(parsed.id, parsed.sourceUrl, parsed.category),
      header: parsed.header,
      body: parsed.body,
      sourceLabel: parsed.sourceLabel,
      sourceUrl: parsed.sourceUrl,
      createdAt: parsed.createdAt,
    }
  } catch {
    return null
  }
}

function buildBellUpdate(source: EserviceMonitorSource, current: EserviceSourceSnapshot): EserviceBellUpdate {
  const serviceList = source.relatedCatalogItems.join(", ")
  return {
    id: `${source.id}:${current.contentHash.slice(0, 12)}`,
    variant: "info",
    category: source.category,
    header: `Official source update: ${source.headline}`,
    body: `The official ${source.sourceLabel} page changed on ${new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeZone: "Africa/Johannesburg" }).format(new Date(current.checkedAt))}. Check the linked guidance for current information relevant to: ${serviceList}. This alert confirms a source-page change, not that every related service requirement changed.`,
    sourceLabel: source.sourceLabel,
    sourceUrl: source.sourceUrl,
    createdAt: current.checkedAt,
  }
}

async function publishBellUpdate(redis: Redis, source: EserviceMonitorSource, current: EserviceSourceSnapshot) {
  const update = buildBellUpdate(source, current)
  const recent = await redis.lrange<string>(PUBLIC_UPDATES_KEY, 0, MAX_PUBLIC_UPDATES - 1)
  if (recent.some((entry) => parseBellUpdate(entry)?.id === update.id)) return false
  await redis.lpush(PUBLIC_UPDATES_KEY, JSON.stringify(update))
  await redis.ltrim(PUBLIC_UPDATES_KEY, 0, MAX_PUBLIC_UPDATES - 1)
  return true
}

async function checkOneSource(redis: Redis, source: EserviceMonitorSource) {
  const key = `${SOURCE_PREFIX}:${source.id}`
  const current = await fetchSnapshot(source)
  const previous = parseSnapshot(await redis.get<string>(key))

  if (!previous) {
    await redis.set(key, JSON.stringify(current))
    return "baselined" as const
  }

  if (previous.contentHash !== current.contentHash) {
    const published = await publishBellUpdate(redis, source, current)
    await redis.set(key, JSON.stringify(current))
    return published ? "published" as const : "unchanged" as const
  }

  await redis.set(key, JSON.stringify(current))
  return "unchanged" as const
}

function errorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected source check failure."
  return message.slice(0, 240)
}

export async function checkOfficialNoticeSources() {
  const redis = getRedis()
  const sources = getEserviceMonitorSources()
  if (sources.length === 0) throw new Error("No approved official notice sources are configured.")

  const results = await Promise.all(sources.map(async (source) => {
    try {
      return { sourceId: source.id, result: await checkOneSource(redis, source) }
    } catch (error) {
      return { sourceId: source.id, error: errorMessage(error) }
    }
  }))

  const failedSources = results.flatMap((result) => "error" in result ? [{ sourceId: result.sourceId, error: result.error }] : [])
  return {
    checkedAt: new Date().toISOString(),
    sourceCount: sources.length,
    baselineCount: results.filter((result) => "result" in result && result.result === "baselined").length,
    publishedCount: results.filter((result) => "result" in result && result.result === "published").length,
    unchangedCount: results.filter((result) => "result" in result && result.result === "unchanged").length,
    failedSources,
  }
}

export async function listEserviceBellUpdates(limit = DEFAULT_PUBLIC_UPDATE_LIMIT): Promise<EserviceBellUpdate[]> {
  const redis = getRedis()
  const entries = await redis.lrange<string>(PUBLIC_UPDATES_KEY, 0, Math.min(Math.max(limit, 1), DEFAULT_PUBLIC_UPDATE_LIMIT) - 1)
  const oldestAllowed = Date.now() - NOTICE_RETENTION_DAYS * 24 * 60 * 60 * 1000
  return entries.flatMap((entry) => {
    const parsed = parseBellUpdate(entry)
    return parsed && new Date(parsed.createdAt).getTime() >= oldestAllowed ? [parsed] : []
  })
}
