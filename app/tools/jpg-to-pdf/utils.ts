// app/tools/jpg-to-pdf/utils.ts
import { HISTORY_KEY, EXT_TYPE_FALLBACK } from "./constants"
import type { HistoryEntry } from "./types"

// ── Image pipeline (split out to keep every file under 400 lines) ──────────
// Re-exported so existing `from "./utils"` imports keep working unchanged.
export { compressImage, generateThumbnail, generateCroppedPreview, fitToPage } from "./image-render"

export function formatAspectRatio(width: number, height: number): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return "—"
  const ratio = width / height
  const common = [
    [1, 1], [4, 3], [3, 2], [5, 4], [16, 9], [9, 16], [3, 4], [2, 3],
  ] as const
  const match = common.find(([w, h]) => Math.abs(ratio - w / h) < 0.025)
  if (match) return `${match[0]}:${match[1]}`
  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b)
  const divisor = gcd(Math.round(width), Math.round(height))
  const simplifiedW = Math.round(width) / divisor
  const simplifiedH = Math.round(height) / divisor
  if (simplifiedW <= 100 && simplifiedH <= 100) return `${simplifiedW}:${simplifiedH}`
  return `${ratio.toFixed(2)}:1`
}

// ── File naming ────────────────────────────────────────────────────────────
const pad2 = (n: number) => String(n).padStart(2, "0")

function stamp(date = new Date()) {
  return {
    date: `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`,
    time: `${pad2(date.getHours())}${pad2(date.getMinutes())}`,
  }
}
function safeOriginalName(name: string) {
  const base = name.replace(/\.[^/.]+$/, "")
  const clean = base.replace(/[^a-zA-Z0-9 _.-]+/g, " ").replace(/\s+/g, " ").trim()
  return clean.slice(0, 96) || "image"
}
export function buildFileName(sourceLabel: string, usedNames: Set<string>) {
  const { date, time } = stamp()
  const originalName = safeOriginalName(sourceLabel)
  let name = `PDF-ABH-${date}-${time}-${originalName}.pdf`
  let n = 2
  while (usedNames.has(name)) {
    name = `PDF-ABH-${date}-${time}-${originalName}-${n}.pdf`
    n++
  }
  usedNames.add(name)
  return name
}

// ── File type + labels ─────────────────────────────────────────────────────
export function resolveFileType(file: File, acceptedTypes: string[]): string | null {
  if (acceptedTypes.includes(file.type)) return file.type
  const ext = file.name.split(".").pop()?.toLowerCase() || ""
  const fallback = EXT_TYPE_FALLBACK[ext]
  return fallback && acceptedTypes.includes(fallback) ? fallback : null
}

export function qualityLabel(q: number) {
  if (q >= 0.9) return "Best quality"
  if (q >= 0.78) return "High quality"
  if (q >= 0.6) return "Balanced"
  if (q >= 0.48) return "Smaller file"
  return "Smallest file"
}

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatLocalDateTime(isoDate: string) {
  const d = new Date(isoDate)
  const datePart = d.toLocaleDateString(undefined, { day: "2-digit", month: "short" })
  const timePart = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  return `${datePart} · ⌚ ${timePart}`
}

// ── History (localStorage) ─────────────────────────────────────────────────
export const saveHistory = (entries: HistoryEntry[]) => {
  try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 8))) } catch {}
}

export const clearHistory = () => {
  try { window.localStorage.removeItem(HISTORY_KEY) } catch {}
}

export const loadHistory = (): HistoryEntry[] => {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Any entry without a valid isoDate is dropped so "Invalid Date" can never
    // render; the cleaned list is persisted once so this self-heals.
    const valid = parsed.filter(
      (e): e is HistoryEntry =>
        !!e &&
        typeof e.fileName === "string" &&
        typeof e.isoDate === "string" &&
        !Number.isNaN(new Date(e.isoDate).getTime())
    )
    if (valid.length !== parsed.length) saveHistory(valid)
    return valid
  } catch {
    return []
  }
}

// ── Content hash (real identity of a photo) ────────────────────────────────
export async function hashFile(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer()
    const digest = await crypto.subtle.digest("SHA-256", buffer)
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("")
  } catch {
    return `fallback:${file.name}:${file.size}:${file.lastModified}`
  }
} 
