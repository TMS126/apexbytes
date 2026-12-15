// app/tools/jpg-to-pdf/pdf-builder.ts
import { PAGE_SIZES } from "./constants"
import { buildFileName, compressImage, fitToPage } from "./utils"
import { yieldToMain } from "./task-queue"
import type { ConvertError, ConvertMode, ConvertedFile, ImageFilter, ImageItem, PageSize } from "./types"

// ── Types ──────────────────────────────────────────────────────────────────
export interface BuildPdfsInput {
  targets: ImageItem[]
  mode: ConvertMode
  pageSize: PageSize
  quality: number
  rotations: Record<string, number>
  filters: Record<string, ImageFilter>
  onProgress: (percent: number) => void
}

export interface BuildPdfsResult {
  results: ConvertedFile[]
  failures: ConvertError[]
}

// ── Build PDFs (no downloading here — the caller decides what to save) ─────
// jsPDF is loaded on demand so it stays out of the page's first bundle. One
// image is processed at a time, with a yield between each, so a phone never
// holds more than one decoded photo in memory.
export async function buildPdfs({
  targets, mode, pageSize, quality, rotations, filters, onProgress,
}: BuildPdfsInput): Promise<BuildPdfsResult> {
  const { jsPDF } = await import("jspdf")
  const page = PAGE_SIZES[pageSize]
  const format: [number, number] = [page.w, page.h]
  const failures: ConvertError[] = []
  const results: ConvertedFile[] = []
  const usedNames = new Set<string>()

  const renderPage = async (item: ImageItem) => {
    const { dataUrl, width, height } = await compressImage(item.file, rotations[item.id] || 0, quality, item.crop, filters[item.id])
    return { dataUrl, ...fitToPage(width, height, page) }
  }
  const failureFor = (item: ImageItem, err: unknown): ConvertError => ({
    fileName: item.file.name,
    reason: err instanceof Error ? err.message : "Failed to process.",
    id: item.id,
  })

  if (mode === "merge") {
    const pdf = new jsPDF({ unit: "mm", format })
    let addedAny = false
    const succeededIds: string[] = []
    for (let i = 0; i < targets.length; i++) {
      const item = targets[i]
      try {
        const { dataUrl, x, y, renderW, renderH } = await renderPage(item)
        if (addedAny) pdf.addPage(format)
        pdf.addImage(dataUrl, "JPEG", x, y, renderW, renderH, undefined, "FAST")
        addedAny = true
        succeededIds.push(item.id)
      } catch (err) {
        failures.push(failureFor(item, err))
      }
      onProgress(Math.round(((i + 1) / targets.length) * 100))
      await yieldToMain()
    }
    if (addedAny) {
      const sourceName = targets.length === 1 ? targets[0].file.name : `${targets[0].file.name}-merged-${targets.length}-images`
      results.push({
        fileName: buildFileName(sourceName, usedNames),
        blob: pdf.output("blob") as Blob,
        sourceIds: succeededIds,
      })
    }
    return { results, failures }
  }

  for (let i = 0; i < targets.length; i++) {
    const item = targets[i]
    try {
      const { dataUrl, x, y, renderW, renderH } = await renderPage(item)
      const pdf = new jsPDF({ unit: "mm", format })
      pdf.addImage(dataUrl, "JPEG", x, y, renderW, renderH, undefined, "FAST")
      results.push({
        fileName: buildFileName(item.file.name, usedNames),
        blob: pdf.output("blob") as Blob,
        sourceIds: [item.id],
      })
    } catch (err) {
      failures.push(failureFor(item, err))
    }
    onProgress(Math.round(((i + 1) / targets.length) * 100))
    await yieldToMain()
  }
  return { results, failures }
}
