"use client"
/* eslint-disable @next/next/no-img-element -- gallery URLs may be authenticated or arbitrary runtime assets. */

import { useEffect, useRef, useState } from "react"
import { X, CaretLeft, CaretRight } from "@phosphor-icons/react"
import { useFocusTrap } from "@/components/services-page/shared"

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  )
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])
  return isMobile
}

export function ZoomOverlay({ images, startIndex, onClose, title, onIndexChange }: {
  images: string[]
  startIndex: number
  onClose: () => void
  title: string
  onIndexChange?: (index: number) => void
}) {
  const [idx, setIdx]   = useState(startIndex)
  const isMobile        = useIsMobile()
  const touchStartX     = useRef(0)
  const touchStartY     = useRef(0)
  const viewerRef       = useRef<HTMLDivElement>(null)

  useFocusTrap(true, viewerRef)

  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => { document.documentElement.style.overflow = previousOverflow }
  }, [])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape")     onClose()
      if (e.key === "ArrowLeft")  { e.preventDefault(); setIdx(i => (i - 1 + images.length) % images.length) }
      if (e.key === "ArrowRight") { e.preventDefault(); setIdx(i => (i + 1) % images.length) }
    }
    document.addEventListener("keydown", fn)
    return () => document.removeEventListener("keydown", fn)
  }, [onClose, images.length])

  useEffect(() => {
    onIndexChange?.(idx)
  }, [idx, onIndexChange])

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY.current)
    if (Math.abs(dx) < 40 || dy > Math.abs(dx)) return
    if (dx < 0) setIdx(i => (i + 1) % images.length)
    else setIdx(i => (i - 1 + images.length) % images.length)
  }

  return (
    <div
      ref={viewerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image viewer`}
      tabIndex={-1}
      className="fixed inset-0 z-[10300] flex items-center justify-center bg-black"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors active:scale-90"
      >
        <X size={18} weight="bold" />
      </button>
      {images.length > 1 && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 px-3 py-1.5 rounded-full bg-black/50  text-white text-[0.84rem] font-medium tracking-widest">
          {idx + 1} / {images.length}
        </div>
      )}
      <div className="relative w-full h-full flex items-center justify-center px-4">
        <img
          key={idx}
          src={images[idx]}
          alt={`${title} — image ${idx + 1} of ${images.length}`}
          className="max-w-full max-h-[90dvh] object-contain rounded-lg abh-shadow-zoom-image select-none animate-in zoom-in-95 duration-200"
          draggable={false}
          onClick={onClose}
        />
      </div>
      {images.length > 1 && (
        <>
          <button
            onClick={() => setIdx(i => (i - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors active:scale-90"
          >
            <CaretLeft size={18} weight="bold" />
          </button>
          <button
            onClick={() => setIdx(i => (i + 1) % images.length)}
            aria-label="Next image"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors active:scale-90"
          >
            <CaretRight size={18} weight="bold" />
          </button>
        </>
      )}
      {images.length > 1 && (
        isMobile ? (
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-[0.78rem] font-medium uppercase tracking-widest whitespace-nowrap pointer-events-none">
            Swipe or use arrow keys
          </p>
        ) : (
          <button
            onClick={() => setIdx(i => (i + 1) % images.length)}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 hover:text-white/80 text-[0.78rem] font-medium uppercase tracking-widest whitespace-nowrap transition-colors"
          >
            Click to view next image · or use arrow keys
          </button>
        )
      )}
    </div>
  )
}
