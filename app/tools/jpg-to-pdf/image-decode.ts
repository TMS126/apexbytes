// app/tools/jpg-to-pdf/image-decode.ts
import { MAX_CANVAS_DIMENSION } from "./constants"

// ── Types ──────────────────────────────────────────────────────────────────
export type DecodedSource = { source: CanvasImageSource; width: number; height: number; cleanup: () => void }

// ── Size cascade ───────────────────────────────────────────────────────────
// Starts at the size the caller actually needs, then steps down on failure.
// AUDIT FIX: thumbnails used to start at 2200px even though they draw at
// 480px, so selecting many photos decoded every one at full size.
const FALLBACK_SIZES = [1600, 1200, 900, 600, 400] as const

function cascadeFor(maxDim: number): number[] {
  return [maxDim, ...FALLBACK_SIZES.filter((size) => size < maxDim)]
}

function cappedDims(naturalW: number, naturalH: number, maxDim: number) {
  const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH))
  return { w: Math.max(1, Math.round(naturalW * scale)), h: Math.max(1, Math.round(naturalH * scale)) }
}

// ── Probe natural dimensions ───────────────────────────────────────────────
function probeDimensions(file: File): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight
      URL.revokeObjectURL(url)
      if (w > 0 && h > 0) resolve({ w, h })
      else reject(new Error("Image reported zero dimensions."))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image's dimensions.")) }
    img.src = url
  })
}

/** Read source dimensions without decoding the full image into a canvas. */
export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return probeDimensions(file).then(({ w, h }) => ({ width: w, height: h }))
}

// ── Decode via createImageBitmap ───────────────────────────────────────────
async function decodeViaBitmapCascade(file: File, naturalW: number, naturalH: number, sizes: number[]): Promise<DecodedSource> {
  if (typeof createImageBitmap !== "function") throw new Error("createImageBitmap unsupported")
  let lastErr: unknown
  for (const target of sizes) {
    const { w, h } = cappedDims(naturalW, naturalH, target)
    try {
      const bitmap = await createImageBitmap(file, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" })
      return { source: bitmap, width: bitmap.width, height: bitmap.height, cleanup: () => bitmap.close() }
    } catch (err) {
      lastErr = err
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Bitmap decode failed at every size.")
}

// ── Decode via <img> + canvas ──────────────────────────────────────────────
function decodeViaImageElementCascade(file: File, naturalW: number, naturalH: number, sizes: number[]): Promise<DecodedSource> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      let lastErr: unknown
      for (const target of sizes) {
        const { w, h } = cappedDims(naturalW, naturalH, target)
        const canvas = document.createElement("canvas")
        try {
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext("2d")
          if (!ctx) throw new Error("Canvas not supported on this device.")
          ctx.drawImage(img, 0, 0, w, h)
          URL.revokeObjectURL(url)
          resolve({
            source: canvas,
            width: w,
            height: h,
            // Releases canvas memory immediately (iOS Safari holds it until GC).
            cleanup: () => { canvas.width = 0; canvas.height = 0 },
          })
          return
        } catch (err) {
          canvas.width = 0
          canvas.height = 0
          lastErr = err
        }
      }
      URL.revokeObjectURL(url)
      reject(lastErr instanceof Error ? lastErr : new Error("Could not process this image at any size."))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image.")) }
    img.src = url
  })
}

async function withTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return fn()
  }
}

// ── Public: adaptive decode ────────────────────────────────────────────────
export async function decodeSourceAdaptive(file: File, maxDim: number = MAX_CANVAS_DIMENSION): Promise<DecodedSource> {
  const { w: naturalW, h: naturalH } = await probeDimensions(file)
  const sizes = cascadeFor(maxDim)
  try {
    return await withTransientRetry(() => decodeViaBitmapCascade(file, naturalW, naturalH, sizes))
  } catch {
    return await withTransientRetry(() => decodeViaImageElementCascade(file, naturalW, naturalH, sizes))
  }
}
