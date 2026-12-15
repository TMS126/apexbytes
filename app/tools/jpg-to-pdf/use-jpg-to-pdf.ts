// app/tools/jpg-to-pdf/use-jpg-to-pdf.ts
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState, useCallback, useEffect, useRef } from "react"
import { BIZ, waLink } from "@/lib/brand"
import { ACCEPTED_TYPES, MAX_FILES, MAX_FILE_SIZE_MB } from "./constants"
import { clearHistory, compressImage, generateCroppedPreview, generateThumbnail, hashFile, loadHistory, resolveFileType, saveHistory } from "./utils"
import { getImageDimensions } from "./image-decode"
import { buildPdfs } from "./pdf-builder"
import { downloadSequentially, triggerDownload } from "./download"
import { mapWithConcurrency } from "./task-queue"
import type { ImageItem, ConvertMode, PageSize, ConvertError, ConvertedFile, HistoryEntry, ReconvertPrompt, CropRect, ImageFilter } from "./types"

// Hashing reads whole files and thumbnails decode whole photos, so both run a
// couple at a time instead of all 20 at once.
const HASH_CONCURRENCY = 3
const THUMB_CONCURRENCY = 2

export function useJpgToPdf() {
  // ─── STATE ──────────────────────────────────────────────────────────────
  const [images, setImages] = useState<ImageItem[]>([])
  const [mode, setMode] = useState<ConvertMode>("merge")
  const [pageSize, setPageSize] = useState<PageSize>("a4")
  const [quality, setQuality] = useState(0.75)
  const [rotations, setRotations] = useState<Record<string, number>>({})
  const [filters, setFilters] = useState<Record<string, ImageFilter>>({})
  const [isConverting, setIsConverting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [errors, setErrors] = useState<ConvertError[]>([])
  const [convertedFiles, setConvertedFiles] = useState<ConvertedFile[]>([])
  const [convertedIds, setConvertedIds] = useState<Set<string>>(new Set())
  const [reconvertPrompt, setReconvertPrompt] = useState<ReconvertPrompt>(null)
  const [sendNotice, setSendNotice] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory())
  const [estimatedBytes, setEstimatedBytes] = useState<number | null>(null)
  const [retryingIds, setRetryingIds] = useState<Set<string>>(new Set())

  // Always-fresh snapshot of images for async work (hashing, previews).
  const imagesRef = useRef<ImageItem[]>(images)
  const addOperationRef = useRef(0)
  useEffect(() => { imagesRef.current = images }, [images])

  // AUDIT FIX: preview object URLs were never revoked when leaving the page.
  useEffect(() => {
    return () => { imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl)) }
  }, [])

  // ─── LIVE SIZE ESTIMATE ─────────────────────────────────────────────────
  useEffect(() => {
    const selected = images.filter((img) => img.selected)
    if (selected.length === 0) {
      const frame = requestAnimationFrame(() => setEstimatedBytes(null))
      return () => cancelAnimationFrame(frame)
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const sample = selected[0]
        const { dataUrl } = await compressImage(sample.file, rotations[sample.id] || 0, quality, sample.crop, filters[sample.id])
        if (cancelled) return
        const sampleBytes = Math.round((dataUrl.length * 3) / 4)
        const ratio = sampleBytes / sample.file.size
        const totalOriginal = selected.reduce((sum, img) => sum + img.file.size, 0)
        setEstimatedBytes(Math.round(totalOriginal * ratio))
      } catch {
        if (!cancelled) setEstimatedBytes(null)
      }
    }, 350)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [images, quality, rotations, filters])

  // ─── FILE INTAKE ────────────────────────────────────────────────────────
  // Identity = SHA-256 of the file's bytes, so a re-uploaded photo replaces its
  // grid entry in place whatever the OS renamed it to.
  const addFiles = useCallback((fileList: FileList | File[]) => {
    const operationId = ++addOperationRef.current
    setConvertedFiles([])
    setSendNotice(null)
    setReconvertPrompt(null)
    const incomingErrors: ConvertError[] = []
    const candidates: File[] = []

    Array.from(fileList).forEach((file) => {
      if (!resolveFileType(file, ACCEPTED_TYPES)) {
        incomingErrors.push({ fileName: file.name, reason: "Unsupported type — JPG, PNG or WEBP only." })
        return
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        incomingErrors.push({ fileName: file.name, reason: `Over ${MAX_FILE_SIZE_MB}MB — try a smaller image.` })
        return
      }
      candidates.push(file)
    })

    if (candidates.length === 0) { setErrors(incomingErrors); return }

    ;(async () => {
      const hashed = await mapWithConcurrency(candidates, HASH_CONCURRENCY, async (file) => ({ file, hash: await hashFile(file) }))
      if (operationId !== addOperationRef.current) return

      const working = [...imagesRef.current]
      const toThumbnail: { id: string; file: File }[] = []
      const replacedIds: string[] = []
      let slotsLeft = MAX_FILES - working.length

      hashed.forEach(({ file, hash }) => {
        const existingIdx = working.findIndex((img) => img.hash === hash)
        if (existingIdx !== -1) {
          const existing = working[existingIdx]
          URL.revokeObjectURL(existing.previewUrl)
          working[existingIdx] = { ...existing, file, hash, previewUrl: URL.createObjectURL(file), selected: true, crop: undefined, width: undefined, height: undefined }
          replacedIds.push(existing.id)
          toThumbnail.push({ id: existing.id, file })
          return
        }
        if (slotsLeft <= 0) {
          incomingErrors.push({ fileName: file.name, reason: `Skipped — ${MAX_FILES} image limit reached.` })
          return
        }
        slotsLeft -= 1
        const id = `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`
        working.push({ id, file, hash, previewUrl: URL.createObjectURL(file), selected: true })
        toThumbnail.push({ id, file })
      })

      setImages(working)
      imagesRef.current = working

      if (replacedIds.length > 0) {
        // Re-uploaded content is a fresh photo: rotation, filter and
        // "already converted" status don't carry over.
        setRotations((prev) => { const next = { ...prev }; replacedIds.forEach((id) => { delete next[id] }); return next })
        setFilters((prev) => { const next = { ...prev }; replacedIds.forEach((id) => { delete next[id] }); return next })
        setConvertedIds((prev) => { const next = new Set(prev); replacedIds.forEach((id) => next.delete(id)); return next })
      }

      setErrors(incomingErrors)

      // Thumbnails render two at a time. If a photo was removed while its
      // thumbnail was being made, the new URL is revoked instead of leaking.
      void mapWithConcurrency(toThumbnail, THUMB_CONCURRENCY, async (item) => {
        if (operationId !== addOperationRef.current) return
        try {
          const [thumbUrl, dimensions] = await Promise.all([
            generateThumbnail(item.file),
            getImageDimensions(item.file).catch(() => null),
          ])
          if (operationId !== addOperationRef.current) { URL.revokeObjectURL(thumbUrl); return }
          if (!imagesRef.current.some((img) => img.id === item.id)) { URL.revokeObjectURL(thumbUrl); return }
          setImages((prev) => prev.map((img) => {
            if (img.id !== item.id) return img
            URL.revokeObjectURL(img.previewUrl)
            return { ...img, previewUrl: thumbUrl, width: dimensions?.width, height: dimensions?.height }
          }))
        } catch {
          // Keep the full-size preview if a thumbnail can't be made.
        }
      })
    })()
  }, [])

  // ─── IMAGE ACTIONS ──────────────────────────────────────────────────────
  const removeImage = (id: string) => {
    addOperationRef.current += 1
    setImages((prev) => {
      const target = prev.find((img) => img.id === id)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((img) => img.id !== id)
    })
    setRotations((prev) => { const next = { ...prev }; delete next[id]; return next })
    setFilters((prev) => { const next = { ...prev }; delete next[id]; return next })
    // A removed image's id could otherwise linger in convertedIds forever.
    setConvertedIds((prev) => { const next = new Set(prev); next.delete(id); return next })
  }

  const toggleSelect = (id: string) => setImages((p) => p.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i)))
  const selectAll = (value: boolean) => setImages((p) => p.map((i) => ({ ...i, selected: value })))

  // Grid thumbnail must reflect what will actually be converted. Crop,
  // rotation (when cropped) and filter are passed explicitly by the caller so a
  // preview never lags one state update behind.
  const regeneratePreview = useCallback(async (id: string, crop: CropRect | undefined, rotation: number, filter: ImageFilter) => {
    const target = imagesRef.current.find((img) => img.id === id)
    if (!target) return
    try {
      const thumbUrl = await generateCroppedPreview(target.file, crop, rotation, filter)
      if (!imagesRef.current.some((img) => img.id === id)) { URL.revokeObjectURL(thumbUrl); return }
      setImages((prev) => prev.map((img) => {
        if (img.id !== id) return img
        URL.revokeObjectURL(img.previewUrl)
        return { ...img, previewUrl: thumbUrl }
      }))
    } catch {
      // Leave the existing preview in place rather than breaking the thumbnail.
    }
  }, [])

  // Rotation is normally a CSS transform in the grid (instant). It is only
  // BAKED into the thumbnail when the image is cropped, because a quad crop's
  // math depends on rotation (image-grid.tsx skips the CSS rotation for those).
  const rotateImage = (id: string) => {
    const next = ((rotations[id] || 0) + 90) % 360
    setRotations((p) => ({ ...p, [id]: next }))
    const target = imagesRef.current.find((img) => img.id === id)
    if (target?.crop) regeneratePreview(id, target.crop, next, filters[id] || "none")
  }

  const resetRotation = (id: string) => {
    setRotations((p) => ({ ...p, [id]: 0 }))
    const target = imagesRef.current.find((img) => img.id === id)
    if (target?.crop) regeneratePreview(id, target.crop, 0, filters[id] || "none")
  }

  const setCrop = (id: string, crop: CropRect | undefined) => {
    setImages((p) => p.map((i) => (i.id === id ? { ...i, crop } : i)))
    regeneratePreview(id, crop, rotations[id] || 0, filters[id] || "none")
  }

  // Filters always bake through the canvas. Rotation is baked alongside only
  // if the image is also cropped.
  const setFilter = (id: string, filter: ImageFilter) => {
    setFilters((p) => ({ ...p, [id]: filter }))
    const target = imagesRef.current.find((img) => img.id === id)
    if (!target) return
    const bakedRotation = target.crop ? (rotations[id] || 0) : 0
    regeneratePreview(id, target.crop, bakedRotation, filter)
  }

  const retryImage = async (id: string) => {
    const target = images.find((img) => img.id === id)
    if (!target) return
    setRetryingIds((prev) => new Set([...prev, id]))
    try {
      await compressImage(target.file, rotations[id] || 0, quality, target.crop, filters[id])
      setErrors((prev) => prev.filter((e) => e.id !== id))
    } catch {
      setErrors((prev) => [
        ...prev.filter((e) => e.id !== id),
        { fileName: target.file.name, id, reason: "Still can't read this image. Try re-saving or re-exporting the photo, then re-upload it." },
      ])
    } finally {
      setRetryingIds((prev) => { const next = new Set(prev); next.delete(id); return next })
    }
  }

  const reorder = (from: number, to: number) => {
    if (from === to || Number.isNaN(from)) return
    setImages((prev) => {
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }

  const clearAll = () => {
    addOperationRef.current += 1
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl))
    setImages([])
    setRotations({})
    setFilters({})
    setErrors([])
    setConvertedFiles([])
    setSendNotice(null)
    setReconvertPrompt(null)
  }

  // ─── CONVERSION ─────────────────────────────────────────────────────────
  const runConvert = async (idsToConvert: string[]) => {
    const targets = images.filter((img) => idsToConvert.includes(img.id))
    if (targets.length === 0) return

    setIsConverting(true)
    setProgress(0)
    setErrors([])
    setConvertedFiles([])
    setSendNotice(null)

    try {
      const { results, failures } = await buildPdfs({ targets, mode, pageSize, quality, rotations, filters, onProgress: setProgress })

      if (failures.length > 0) setErrors(failures)
      setConvertedFiles(results)

      const failedIds = new Set(failures.map((f) => f.id))
      const succeededIds = targets.filter((tg) => !failedIds.has(tg.id)).map((tg) => tg.id)
      if (succeededIds.length > 0) setConvertedIds((prev) => new Set([...prev, ...succeededIds]))

      if (results.length > 0) {
        const nowIso = new Date().toISOString()
        const entries = results.map((r) => ({ fileName: r.fileName, isoDate: nowIso }))
        const updated = [...entries, ...history].slice(0, 8)
        setHistory(updated)
        saveHistory(updated)

        await downloadSequentially(results)
        if (results.length > 1) {
          setSendNotice("Your browser may ask to allow multiple downloads. If any file is missing, use the Download buttons below.")
        }
      }
    } catch (err) {
      setErrors([{ fileName: "General", reason: err instanceof Error ? err.message : "Something went wrong." }])
    } finally {
      setIsConverting(false)
    }
  }

  const requestConvert = () => {
    const selected = images.filter((img) => img.selected)
    if (selected.length === 0) return
    const overlap = selected.filter((img) => convertedIds.has(img.id))
    if (overlap.length > 0) {
      setReconvertPrompt({ overlapCount: overlap.length, totalCount: selected.length })
      return
    }
    runConvert(selected.map((img) => img.id))
  }

  const resolveReconvert = (choice: "all" | "new-only" | "cancel") => {
    setReconvertPrompt(null)
    if (choice === "cancel") return
    const selected = images.filter((img) => img.selected)
    const ids = choice === "all" ? selected.map((i) => i.id) : selected.filter((i) => !convertedIds.has(i.id)).map((i) => i.id)
    if (ids.length > 0) runConvert(ids)
  }

  // ─── MANUAL DOWNLOAD (recovers from blocked automatic downloads) ────────
  const downloadFile = (file: ConvertedFile) => triggerDownload(file.blob, file.fileName)
  const downloadAll = () => { void downloadSequentially(convertedFiles) }

  // ─── SEND ───────────────────────────────────────────────────────────────
  const handleSend = async (file: ConvertedFile) => {
    setSendNotice(null)
    const message = `Hi ${BIZ.name}! I converted a PDF using your JPG to PDF tool (${file.fileName}) and would like some help with it.`
    const pdfFile = new File([file.blob], file.fileName, { type: "application/pdf" })

    const canNativeShare =
      typeof navigator !== "undefined" && "share" in navigator && "canShare" in navigator &&
      navigator.canShare({ files: [pdfFile] })

    if (canNativeShare) {
      try {
        await navigator.share({ files: [pdfFile], title: file.fileName, text: message })
        setSendNotice("Share sheet opened — pick WhatsApp to send it over.")
        return
      } catch (error) {
        // Cancelling the native share sheet is an intentional user action;
        // do not unexpectedly open a second app as a fallback.
        if (error instanceof DOMException && error.name === "AbortError") {
          setSendNotice("Share cancelled.")
          return
        }
        // Non-cancellation failures can still use the explicit WhatsApp fallback.
      }
    }
    window.open(waLink(message), "_blank", "noopener,noreferrer")
    setSendNotice(`WhatsApp opened — attach "${file.fileName}" before sending.`)
  }

  const clearRecents = () => { clearHistory(); setHistory([]) }
  const selectedCount = images.filter((img) => img.selected).length

  // ─── RETURN ─────────────────────────────────────────────────────────────
  return {
    images, mode, setMode, pageSize, setPageSize, quality, setQuality,
    rotations, filters, isConverting, progress, errors, convertedFiles, convertedIds, reconvertPrompt,
    sendNotice, history, selectedCount, estimatedBytes, retryingIds,
    addFiles, removeImage, toggleSelect, selectAll, rotateImage, resetRotation, setCrop, setFilter, retryImage, reorder,
    clearAll, requestConvert, resolveReconvert, handleSend, clearRecents, downloadFile, downloadAll,
  }
          } 
