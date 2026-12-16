import { createHash } from "node:crypto"
import { Redis } from "@upstash/redis"
import { OFFICIAL_NOTICE_RECORDS, type OfficialNoticeRecord } from "@/lib/home-notice-data"

const REDIS_PREFIX = "apexbytes:eservice-update-review"
const PROPOSALS_KEY = `${REDIS_PREFIX}:proposals`
const MAX_PROPOSALS = 500
const MAX_SOURCE_BYTES = 5 * 1024 * 1024
const MAX_EXCERPT_LENGTH = 3_000
const FETCH_TIMEOUT_MS = 12_000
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
  noticeBody: string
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

export interface EserviceUpdateProposal {
  id: string
  sourceId: string
  headline: string
  noticeBody: string
  sourceLabel: string
  sourceUrl: string
  relatedCatalogItems: string[]
  createdAt: string
  previousHash: string
  currentHash: string
  format: "html" | "pdf" | "other"
  previousExcerpt: string
  currentExcerpt: string
  reviewPrompt: string
}

export type EserviceProposalStatus = "pending" | "reviewed" | "dismissed"

export interface EserviceProposalForReview extends EserviceUpdateProposal {
  status: EserviceProposalStatus
  statusUpdatedAt?: string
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
      noticeBody: notice.body,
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
      ? "The official PDF changed. Open the source link to review the updated document; this monitor stores its checksum, not a parsed copy."
      : "The official source changed. Open the source link to review it; this monitor stores a checksum only."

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

function parseProposal(value: string): EserviceUpdateProposal | null {
  try {
    const parsed = JSON.parse(value) as EserviceUpdateProposal
    if (typeof parsed.id !== "string" || typeof parsed.sourceUrl !== "string") return null
    return parsed
  } catch {
    return null
  }
}

async function saveProposal(redis: Redis, source: EserviceMonitorSource, previous: EserviceSourceSnapshot, current: EserviceSourceSnapshot) {
  const id = `${source.id}:${current.contentHash.slice(0, 12)}`
  const recent = await redis.lrange<string>(PROPOSALS_KEY, 0, MAX_PROPOSALS - 1)
  if (recent.some((entry) => parseProposal(entry)?.id === id)) return false

  const proposal: EserviceUpdateProposal = {
    id,
    sourceId: source.id,
    headline: source.headline,
    noticeBody: source.noticeBody,
    sourceLabel: source.sourceLabel,
    sourceUrl: source.sourceUrl,
    relatedCatalogItems: source.relatedCatalogItems,
    createdAt: current.checkedAt,
    previousHash: previous.contentHash,
    currentHash: current.contentHash,
    format: current.format,
    previousExcerpt: previous.excerpt,
    currentExcerpt: current.excerpt,
    reviewPrompt: "Compare the changed official source with the linked notice and listed service descriptions, requirements, and links. Draft any proposed wording for human review. No notice or catalog text was changed, and prices/fees are not monitored or included.",
  }

  await redis.lpush(PROPOSALS_KEY, JSON.stringify(proposal))
  await redis.ltrim(PROPOSALS_KEY, 0, MAX_PROPOSALS - 1)
  return true
}

async function checkOneSource(redis: Redis, source: EserviceMonitorSource) {
  const key = `${REDIS_PREFIX}:source:${source.id}`
  const current = await fetchSnapshot(source)
  const previous = parseSnapshot(await redis.get<string>(key))

  if (!previous) {
    await redis.set(key, JSON.stringify(current))
    return "baselined" as const
  }

  if (previous.contentHash !== current.contentHash) {
    const created = await saveProposal(redis, source, previous, current)
    await redis.set(key, JSON.stringify(current))
    return created ? "changed" as const : "unchanged" as const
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
    changedCount: results.filter((result) => "result" in result && result.result === "changed").length,
    unchangedCount: results.filter((result) => "result" in result && result.result === "unchanged").length,
    failedSources,
  }
}

export async function listEserviceUpdateProposals(limit = 100): Promise<EserviceProposalForReview[]> {
  const redis = getRedis()
  const entries = await redis.lrange<string>(PROPOSALS_KEY, 0, Math.min(Math.max(limit, 1), 100) - 1)
  const proposals = entries.flatMap((entry) => {
    const parsed = parseProposal(entry)
    return parsed ? [parsed] : []
  })

  return Promise.all(proposals.map(async (proposal) => {
    let status: EserviceProposalStatus = "pending"
    let statusUpdatedAt: string | undefined
    const value = await redis.get<string>(`${REDIS_PREFIX}:status:${proposal.id}`)
    if (value) {
      try {
        const parsed = JSON.parse(value) as { status?: EserviceProposalStatus; updatedAt?: string }
        if (parsed.status === "reviewed" || parsed.status === "dismissed") {
          status = parsed.status
          statusUpdatedAt = parsed.updatedAt
        }
      } catch {
        // An invalid status entry is treated as pending and can be reviewed again.
      }
    }
    return { ...proposal, status, statusUpdatedAt }
  }))
}

export async function updateEserviceProposalStatus(id: string, status: Exclude<EserviceProposalStatus, "pending">) {
  if (!/^[a-z0-9-]+:[a-f0-9]{12}$/i.test(id)) return false

  const redis = getRedis()
  const entries = await redis.lrange<string>(PROPOSALS_KEY, 0, MAX_PROPOSALS - 1)
  const exists = entries.some((entry) => parseProposal(entry)?.id === id)
  if (!exists) return false

  await redis.set(`${REDIS_PREFIX}:status:${id}`, JSON.stringify({ status, updatedAt: new Date().toISOString() }))
  return true
}
