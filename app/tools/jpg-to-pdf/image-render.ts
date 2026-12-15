// app/tools/jpg-to-pdf/image-render.ts
import { MAX_CANVAS_DIMENSION, PERSPECTIVE_WARP_GRID } from "./constants"
import { decodeSourceAdaptive } from "./image-decode"
import type { CropRect, CropPoint, ImageFilter } from "./types"

type Quad = [CropPoint, CropPoint, CropPoint, CropPoint]

// Source decode size for previews: large enough that a tight crop of a big
// photo still looks sharp, far smaller than the full-quality conversion path.
const PREVIEW_DECODE_DIM = 1600
const THUMB_DECODE_DIM = 640

// ── Canvas memory ──────────────────────────────────────────────────────────
// AUDIT FIX: iOS Safari keeps canvas memory until GC, so converting several
// photos in a row hit "Canvas area exceeds the maximum limit". Every canvas we
// are finished with is zeroed immediately.
function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0
  canvas.height = 0
}

// ── Filters ────────────────────────────────────────────────────────────────
function applyCanvasFilter(canvas: HTMLCanvasElement, filter: ImageFilter | undefined) {
  if (!filter || filter === "none") return
  try {
    const ctx = canvas.getContext("2d")
    if (!ctx || canvas.width === 0 || canvas.height === 0) return
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2]
      if (filter === "grayscale") {
        const gray = r * 0.299 + g * 0.587 + b * 0.114
        data[i] = data[i + 1] = data[i + 2] = Math.min(255, gray * 1.08 + 6)
      } else if (filter === "bw") {
        const gray = r * 0.299 + g * 0.587 + b * 0.114
        // Soft contrast curve instead of a hard 128 threshold so detail in
        // shadows and highlights survives.
        const normalized = Math.max(0, Math.min(1, (gray - 128) / 105 + 0.5))
        const curved = normalized * normalized * (3 - 2 * normalized)
        data[i] = data[i + 1] = data[i + 2] = Math.round(curved * 255)
      } else if (filter === "sepia") {
        data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189)
        data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168)
        data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131)
      }
    }
    ctx.putImageData(imageData, 0, 0)
  } catch {
    // Leave the canvas unfiltered rather than breaking the conversion.
  }
}

// ── Perspective warp ───────────────────────────────────────────────────────
function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function lerpPoint(a: CropPoint, b: CropPoint, t: number): CropPoint {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }
}

// Canvas anti-aliases the edge of every clipped triangle independently. If
// adjacent triangles only meet at the exact same edge, those anti-aliased
// edges can leave transparent hairlines in the mesh. Expand the destination
// clip by a pixel so neighbouring cells overlap instead of exposing the
// canvas underneath them. The transform still uses the original triangle,
// so the perspective mapping itself is unchanged.
const TRIANGLE_CLIP_OVERLAP = 1

function expandTriangle(points: [CropPoint, CropPoint, CropPoint], amount: number): [CropPoint, CropPoint, CropPoint] {
  const center = points.reduce(
    (sum, point) => ({ x: sum.x + point.x / 3, y: sum.y + point.y / 3 }),
    { x: 0, y: 0 },
  )
  return points.map((point) => {
    const dx = point.x - center.x
    const dy = point.y - center.y
    const length = Math.hypot(dx, dy) || 1
    return { x: point.x + (dx / length) * amount, y: point.y + (dy / length) * amount }
  }) as [CropPoint, CropPoint, CropPoint]
}

function drawAffineTriangle(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  src: [CropPoint, CropPoint, CropPoint],
  dst: [CropPoint, CropPoint, CropPoint]
) {
  const [s0, s1, s2] = src
  const [d0, d1, d2] = dst
  const denom = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y)
  if (Math.abs(denom) < 1e-8) return
  const a = ((d1.x - d0.x) * (s2.y - s0.y) - (d2.x - d0.x) * (s1.y - s0.y)) / denom
  const b = ((d1.y - d0.y) * (s2.y - s0.y) - (d2.y - d0.y) * (s1.y - s0.y)) / denom
  const c = ((d2.x - d0.x) * (s1.x - s0.x) - (d1.x - d0.x) * (s2.x - s0.x)) / denom
  const d = ((d2.y - d0.y) * (s1.x - s0.x) - (d1.y - d0.y) * (s2.x - s0.x)) / denom
  const e = d0.x - a * s0.x - c * s0.y
  const f = d0.y - b * s0.x - d * s0.y
  const [clip0, clip1, clip2] = expandTriangle([d0, d1, d2], TRIANGLE_CLIP_OVERLAP)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(clip0.x, clip0.y)
  ctx.lineTo(clip1.x, clip1.y)
  ctx.lineTo(clip2.x, clip2.y)
  ctx.closePath()
  ctx.clip()
  ctx.transform(a, b, c, d, e, f)
  ctx.drawImage(source, 0, 0)
  ctx.restore()
}

function warpQuadToCanvas(source: CanvasImageSource, corners: Quad, outW: number, outH: number): HTMLCanvasElement {
  const [tl, tr, br, bl] = corners
  const canvas = document.createElement("canvas")
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not supported on this device.")
  const grid = PERSPECTIVE_WARP_GRID
  for (let gy = 0; gy < grid; gy++) {
    const t0 = gy / grid, t1 = (gy + 1) / grid
    const srcLeft0 = lerpPoint(tl, bl, t0), srcRight0 = lerpPoint(tr, br, t0)
    const srcLeft1 = lerpPoint(tl, bl, t1), srcRight1 = lerpPoint(tr, br, t1)
    for (let gx = 0; gx < grid; gx++) {
      const u0 = gx / grid, u1 = (gx + 1) / grid
      const s00 = lerpPoint(srcLeft0, srcRight0, u0)
      const s10 = lerpPoint(srcLeft0, srcRight0, u1)
      const s01 = lerpPoint(srcLeft1, srcRight1, u0)
      const s11 = lerpPoint(srcLeft1, srcRight1, u1)
      const d00: CropPoint = { x: u0 * outW, y: t0 * outH }
      const d10: CropPoint = { x: u1 * outW, y: t0 * outH }
      const d01: CropPoint = { x: u0 * outW, y: t1 * outH }
      const d11: CropPoint = { x: u1 * outW, y: t1 * outH }
      drawAffineTriangle(ctx, source, [s00, s10, s01], [d00, d10, d01])
      drawAffineTriangle(ctx, source, [s10, s11, s01], [d10, d11, d01])
    }
  }
  return canvas
}

// ── Rect / quad rendering ──────────────────────────────────────────────────
function computeRectPlan(sourceW: number, sourceH: number, rotation: number, crop: CropRect | undefined, cap: number) {
  const validCrop = crop && crop.w > 0.02 && crop.h > 0.02 ? crop : { x: 0, y: 0, w: 1, h: 1 }
  const sx = validCrop.x * sourceW
  const sy = validCrop.y * sourceH
  const sw = Math.max(1, validCrop.w * sourceW)
  const sh = Math.max(1, validCrop.h * sourceH)
  const swap = rotation === 90 || rotation === 270
  const rawW = swap ? sh : sw
  const rawH = swap ? sw : sh
  const scale = Math.min(1, cap / Math.max(rawW, rawH))
  const width = Math.max(1, Math.round(rawW * scale))
  const height = Math.max(1, Math.round(rawH * scale))
  return { sx, sy, sw, sh, scale, width, height }
}

function renderRectCanvas(source: CanvasImageSource, plan: ReturnType<typeof computeRectPlan>, rotation: number): HTMLCanvasElement {
  const { sx, sy, sw, sh, scale, width, height } = plan
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not supported on this device.")
  ctx.translate(width / 2, height / 2)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.scale(scale, scale)
  ctx.drawImage(source, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh)
  return canvas
}

function renderQuadCanvas(
  source: CanvasImageSource,
  sourceW: number, sourceH: number,
  corners: Quad,
  boundingW: number, boundingH: number,
  rotation: number, cap: number
): HTMLCanvasElement {
  const pxCorners = corners.map((c) => ({ x: c.x * sourceW, y: c.y * sourceH })) as Quad
  const scale = Math.min(1, cap / Math.max(boundingW, boundingH))
  const flatW = Math.max(1, Math.round(boundingW * scale))
  const flatH = Math.max(1, Math.round(boundingH * scale))
  const flattened = warpQuadToCanvas(source, pxCorners, flatW, flatH)
  if (rotation === 0) return flattened
  const swap = rotation === 90 || rotation === 270
  const width = swap ? flatH : flatW
  const height = swap ? flatW : flatH
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) { releaseCanvas(flattened); throw new Error("Canvas not supported on this device.") }
  ctx.translate(width / 2, height / 2)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.drawImage(flattened, -flatW / 2, -flatH / 2)
  releaseCanvas(flattened)
  return canvas
}

function renderCanvas(
  decoded: { source: CanvasImageSource; width: number; height: number },
  crop: CropRect | undefined, rotation: number, cap: number
): HTMLCanvasElement {
  if (crop?.corners) {
    const boundingW = Math.max(1, crop.w * decoded.width)
    const boundingH = Math.max(1, crop.h * decoded.height)
    return renderQuadCanvas(decoded.source, decoded.width, decoded.height, crop.corners, boundingW, boundingH, rotation, cap)
  }
  return renderRectCanvas(decoded.source, computeRectPlan(decoded.width, decoded.height, rotation, crop, cap), rotation)
}

function canvasToObjectUrl(canvas: HTMLCanvasElement, quality: number, failMessage: string): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    canvas.toBlob((blob) => {
      releaseCanvas(canvas)
      if (!blob) { reject(new Error(failMessage)); return }
      resolve(URL.createObjectURL(blob))
    }, "image/jpeg", quality)
  })
}

// ── Public: full-quality page image (data URL for jsPDF) ───────────────────
export const compressImage = async (
  file: File,
  rotation: number,
  quality: number,
  crop?: CropRect,
  filter?: ImageFilter
): Promise<{ dataUrl: string; width: number; height: number }> => {
  const decoded = await decodeSourceAdaptive(file)
  try {
    const canvas = renderCanvas(decoded, crop, rotation, MAX_CANVAS_DIMENSION)
    applyCanvasFilter(canvas, filter)
    const result = { dataUrl: canvas.toDataURL("image/jpeg", quality), width: canvas.width, height: canvas.height }
    releaseCanvas(canvas)
    return result
  } finally {
    decoded.cleanup()
  }
}

// ── Public: grid thumbnail ─────────────────────────────────────────────────
export async function generateThumbnail(file: File, maxDim = 480): Promise<string> {
  try {
    const decoded = await decodeSourceAdaptive(file, Math.max(THUMB_DECODE_DIM, maxDim))
    try {
      const scale = Math.min(1, maxDim / Math.max(decoded.width, decoded.height))
      const w = Math.max(1, Math.round(decoded.width * scale))
      const h = Math.max(1, Math.round(decoded.height * scale))
      const canvas = document.createElement("canvas")
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Canvas not supported on this device.")
      ctx.drawImage(decoded.source, 0, 0, w, h)
      return await canvasToObjectUrl(canvas, 0.7, "Thumbnail generation failed.")
    } finally {
      decoded.cleanup()
    }
  } catch {
    return URL.createObjectURL(file)
  }
}

// ── Public: cropped / filtered / rotated preview ───────────────────────────
export async function generateCroppedPreview(
  file: File,
  crop: CropRect | undefined,
  rotation: number,
  filter?: ImageFilter,
  maxDim = 480
): Promise<string> {
  const decoded = await decodeSourceAdaptive(file, Math.max(PREVIEW_DECODE_DIM, maxDim))
  try {
    const canvas = renderCanvas(decoded, crop, rotation, maxDim)
    applyCanvasFilter(canvas, filter)
    return await canvasToObjectUrl(canvas, 0.75, "Preview generation failed.")
  } finally {
    decoded.cleanup()
  }
}

// ── Page fitting ───────────────────────────────────────────────────────────
export const fitToPage = (width: number, height: number, page: { w: number; h: number }) => {
  const margin = 10
  const maxW = page.w - margin * 2
  const maxH = page.h - margin * 2
  const ratio = Math.min(maxW / width, maxH / height)
  const renderW = width * ratio
  const renderH = height * ratio
  return { x: (page.w - renderW) / 2, y: (page.h - renderH) / 2, renderW, renderH }
}
