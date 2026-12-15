// app/tools/jpg-to-pdf/image-grid.tsx
"use client"

import { memo, useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, ArrowsClockwise, ArrowCounterClockwise, Crop, X, WarningCircle, CircleNotch, Palette } from "@phosphor-icons/react"
import { formatAspectRatio, formatBytes } from "./utils"
import { FILTER_CYCLE, FILTER_LABELS } from "./constants"
import type { ImageItem, ConvertError, ImageFilter } from "./types"
import "./image-grid.css"

function nextFilterIn(current: ImageFilter): ImageFilter {
  const idx = FILTER_CYCLE.indexOf(current)
  return FILTER_CYCLE[(idx + 1) % FILTER_CYCLE.length]
}

function GridItem({
  img, index, imageCount, rotation, filter, err, isRetrying, wasConverted, accentColor,
  onToggleSelect, onRotate, onResetRotation, onRemove, onZoom, onCrop, onRetry, onReorder, onSetFilter,
}: {
  img: ImageItem
  index: number
  imageCount: number
  rotation: number
  filter: ImageFilter
  err: ConvertError | undefined
  isRetrying: boolean
  wasConverted: boolean
  accentColor: string
  onToggleSelect: (id: string) => void
  onRotate: (id: string) => void
  onResetRotation: (id: string) => void
  onRemove: (id: string) => void
  onZoom: (id: string) => void
  onCrop: (id: string) => void
  onRetry: (id: string) => void
  onReorder: (from: number, to: number) => void
  onSetFilter: (id: string, filter: ImageFilter) => void
}) {
  // A cropped image already has its rotation baked into the thumbnail
  // pixels (see rotateImage in use-jpg-to-pdf.ts) — applying the CSS
  // transform on top of that would double-rotate it. Uncropped images
  // still rotate live via CSS since nothing's baked in yet.
  const cssRotation = img.crop ? 0 : rotation
  const upcoming = nextFilterIn(filter)
  const handleReorderKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
    event.preventDefault()
    event.stopPropagation()
    const targetIndex = index + (event.key === "ArrowUp" ? -1 : 1)
    if (targetIndex >= 0 && targetIndex < imageCount) onReorder(index, targetIndex)
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.18 }}
      draggable
      onDragStart={(e) => (e as unknown as React.DragEvent<HTMLLIElement>).dataTransfer.setData("text/plain", String(index))}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => onReorder(Number(e.dataTransfer.getData("text/plain")), index)}
      className={`abh-card abh-interactive-card relative w-full max-w-[11rem] overflow-hidden ${!img.selected ? "opacity-45" : ""}`}
    >
      {/* ─── IMAGE / ZOOM TRIGGER ────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => onZoom(img.id)}
        onKeyDown={handleReorderKeyDown}
        aria-label={`View ${img.file.name} full size, image ${index + 1} of ${imageCount}`}
        aria-describedby="jpg-to-pdf-reorder-help"
        aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
        title="Use Alt + Up/Down Arrow to change PDF order"
        className="relative block w-full aspect-square"
      >
        <Image
          src={img.previewUrl}
          alt={img.file.name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover"
          style={{ transform: `rotate(${cssRotation}deg)` }}
          unoptimized
        />
        {img.crop && (
          <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[0.62rem] font-medium uppercase tracking-widest text-white bg-black/50 px-2 py-0.5 rounded-full">
            {img.crop.corners ? "Shaped" : "Cropped"}
          </span>
        )}
      </button>

      {/* ─── SELECT TOGGLE ───────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => onToggleSelect(img.id)}
        aria-pressed={img.selected}
        aria-label={img.selected ? `Deselect ${img.file.name}` : `Select ${img.file.name}`}
        className="absolute top-2 left-2 w-7 h-7 rounded-full flex items-center justify-center border-2 bg-black/30"
        style={img.selected ? { backgroundColor: accentColor, borderColor: accentColor } : { borderColor: "#ffffff" }}
      >
        {img.selected && <CheckCircle weight="fill" className="w-full h-full text-white" aria-hidden="true" />}
      </button>

      {/* ─── REMOVE ──────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => onRemove(img.id)}
        aria-label={`Remove ${img.file.name}`}
          className="abh-close-chip absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center transition-colors"
    >
        <X size={14} weight="bold" aria-hidden="true" />
      </button>

      {/* ─── ERROR OVERLAY ───────────────────────────────────────────── */}
      {err && (
        <div
          className="abh-error-alert abh-error-alert--overlay absolute inset-0 flex-col justify-center gap-2 rounded-none border-0 px-3 text-center pointer-events-none"
          role="alert"
        >
          <WarningCircle weight="fill" className="w-6 h-6 text-white shrink-0" aria-hidden="true" />
          <p className="text-[0.68rem] font-medium text-white leading-tight">{err.reason}</p>
          <button
            type="button"
            onClick={() => onRetry(img.id)}
            disabled={isRetrying}
            aria-label={`Retry ${img.file.name}`}
            aria-busy={isRetrying}
            className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/25 hover:bg-white/40 disabled:opacity-70 text-white text-[0.62rem] font-medium px-3 py-1 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            {isRetrying ? (
              <CircleNotch size={12} weight="bold" className="animate-spin" aria-hidden="true" />
            ) : (
              <ArrowsClockwise size={12} weight="bold" aria-hidden="true" />
            )}
            {isRetrying ? "Checking…" : "Refresh"}
          </button>
        </div>
      )}

      {/* ─── BOTTOM OVERLAY: NAME, SIZE, ACTIONS ─────────────────────── */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/75 to-black/35 px-2 pt-7 pb-1.5">
        <p className="text-[0.68rem] font-medium text-white truncate mb-1">{img.file.name}</p>
        <p className="text-[0.6rem] text-white mb-1" aria-label="Image dimensions and file size">
          {img.width && img.height ? `${img.width} × ${img.height}px · ${formatAspectRatio(img.width, img.height)}` : "Reading dimensions…"}
          <span className="text-white/85"> · {formatBytes(img.file.size)}</span>
          {filter !== "none" && <span className="text-white/85"> · {FILTER_LABELS[filter]}</span>}
        </p>
        <div className="flex items-center justify-between">
          {wasConverted ? <span className="text-[0.62rem] font-medium uppercase tracking-wide text-white/80">Converted</span> : <span />}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onSetFilter(img.id, upcoming)}
              aria-label={`Image filter for ${img.file.name}: ${FILTER_LABELS[filter]}. Activate to change to ${FILTER_LABELS[upcoming]}.`}
              data-filter-active={filter !== "none"}
              data-keep-border
              className="abh-filter-overlay-control"
            >
              <Palette size={14} weight={filter !== "none" ? "fill" : "bold"} aria-hidden="true" />
            </button>
                         <button type="button" onClick={() => onCrop(img.id)} aria-label={`Crop ${img.file.name}`} data-no-pill="true" className="abh-card-control w-7 h-7 rounded-full flex items-center justify-center">
                           <Crop size={14} weight="bold" aria-hidden="true" />
            </button>
            {rotation !== 0 && (
                              <button type="button" onClick={() => onResetRotation(img.id)} aria-label={`Reset rotation for ${img.file.name}`} data-no-pill="true" className="abh-card-control w-7 h-7 rounded-full flex items-center justify-center">
                                <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
              </button>
            )}
            <button type="button" onClick={() => onRotate(img.id)} aria-label={`Rotate ${img.file.name} 90 degrees`} data-no-pill="true" className="abh-card-control w-7 h-7 rounded-full flex items-center justify-center">              <ArrowsClockwise size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  )
}

const MemoGridItem = memo(GridItem)

export function ImageGrid({
  images, rotations, filters, errors, retryingIds, convertedIds, accentColor,
  onToggleSelect, onRotate, onResetRotation, onRemove, onZoom, onCrop, onRetry, onReorder, onSetFilter,
}: {
  images: ImageItem[]
  rotations: Record<string, number>
  filters: Record<string, ImageFilter>
  errors: ConvertError[]
  retryingIds: Set<string>
  convertedIds: Set<string>
  accentColor: string
  onToggleSelect: (id: string) => void
  onRotate: (id: string) => void
  onResetRotation: (id: string) => void
  onRemove: (id: string) => void
  onZoom: (id: string) => void
  onCrop: (id: string) => void
  onRetry: (id: string) => void
  onReorder: (from: number, to: number) => void
  onSetFilter: (id: string, filter: ImageFilter) => void
}) {
  const [reorderAnnouncement, setReorderAnnouncement] = useState("")
  const errorFor = (img: ImageItem) =>
    errors.find((e) => (e.id ? e.id === img.id : e.fileName === img.file.name))
  const announceReorder = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= images.length || to >= images.length) return
    onReorder(from, to)
    setReorderAnnouncement(`Moved ${images[from].file.name} to position ${to + 1} of ${images.length}.`)
  }

  return (
    <>
      <p id="jpg-to-pdf-reorder-help" className="sr-only">To change PDF page order, focus an image preview and press Alt plus Up Arrow or Down Arrow.</p>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{reorderAnnouncement}</p>
      <ul className="grid w-full grid-cols-[repeat(auto-fit,minmax(9rem,11rem))] justify-center gap-4" aria-label="Images to convert">
        <AnimatePresence initial={false}>
          {images.map((img, index) => (
            <MemoGridItem
              key={img.id}
              img={img}
              index={index}
              imageCount={images.length}
              rotation={rotations[img.id] || 0}
              filter={filters[img.id] || "none"}
              err={errorFor(img)}
              isRetrying={retryingIds.has(img.id)}
              wasConverted={convertedIds.has(img.id)}
              accentColor={accentColor}
              onToggleSelect={onToggleSelect}
              onRotate={onRotate}
              onResetRotation={onResetRotation}
              onRemove={onRemove}
              onZoom={onZoom}
              onCrop={onCrop}
              onRetry={onRetry}
              onReorder={announceReorder}
              onSetFilter={onSetFilter}
            />
          ))}
        </AnimatePresence>
      </ul>
    </>
  )
}
