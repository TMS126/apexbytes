"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { CaretLeft, CaretRight } from "@phosphor-icons/react"
import { projectImages } from "@/lib/gallery-helpers"
import { ZoomOverlay } from "./zoom-overlay"

export function ProjectPageMedia({ title, images }: { title: string; images: readonly string[] }) {
  const pathname = usePathname()
  const safeImages = projectImages(images)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)
  const [storageReady, setStorageReady] = useState(false)
  const touchStart = useRef({ x: 0, y: 0 })
  const count = safeImages.length
  const storageKey = `abh:gallery-zoom:${pathname}`

  const go = useCallback(
    (direction: number) => {
      if (count < 2) return
      setIndex((current) => Math.min(count - 1, Math.max(0, current + direction)))
    },
    [count],
  )

  const closeZoom = useCallback(() => setZoom(null), [])

  // A full refresh reopens the viewer on the same image. An ordinary
  // client-side revisit does not, and closing the viewer clears the saved spot.
  useEffect(() => {
    let restored: number | null = null
    try {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      if (navigation?.type === "reload") {
        const raw = window.sessionStorage.getItem(storageKey)
        const parsed = raw === null ? Number.NaN : Number.parseInt(raw, 10)
        if (Number.isInteger(parsed) && parsed >= 0 && parsed < count) restored = parsed
      }
    } catch {
      restored = null
    }
    const frame = requestAnimationFrame(() => {
      if (restored !== null) {
        setIndex(restored)
        setZoom(restored)
      }
      setStorageReady(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [storageKey, count])

  useEffect(() => {
    if (!storageReady) return
    try {
      if (zoom !== null) window.sessionStorage.setItem(storageKey, String(zoom))
      else window.sessionStorage.removeItem(storageKey)
    } catch {
      // Storage can be unavailable in private modes; the viewer still works.
    }
  }, [zoom, storageKey, storageReady])

  if (count === 0) return null

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    }
  }

  const onTouchEnd = (event: React.TouchEvent) => {
    const dx = event.changedTouches[0].clientX - touchStart.current.x
    const dy = Math.abs(event.changedTouches[0].clientY - touchStart.current.y)
    if (Math.abs(dx) < 40 || dy > Math.abs(dx)) return
    go(dx < 0 ? 1 : -1)
  }

  return (
    <>
      <div
        className="gallery-case-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} project images`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault()
            go(-1)
          }
          if (event.key === "ArrowRight") {
            event.preventDefault()
            go(1)
          }
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          className="gallery-case-frame"
          onClick={() => setZoom(index)}
          id="gallery-active-image"
          aria-live="polite"
          aria-label={`Open ${title}, image ${index + 1} of ${count}`}
        >
          <Image
            key={safeImages[index]}
            src={safeImages[index]}
            alt={`${title} — image ${index + 1} of ${count}`}
            fill
            priority
            sizes="(max-width: 899px) 92vw, 1px"
            className="object-cover"
          />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              className="gallery-case-arrow gallery-case-arrow-prev"
              onClick={() => go(-1)}
              disabled={index === 0}
              aria-label={`Previous image for ${title}`}
            >
              <CaretLeft size={17} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="gallery-case-arrow gallery-case-arrow-next"
              onClick={() => go(1)}
              disabled={index === count - 1}
              aria-label={`Next image for ${title}`}
            >
              <CaretRight size={17} weight="bold" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="gallery-case-dots" role="group" aria-label={`Choose an image for ${title}`}>
          {safeImages.map((src, dotIndex) => (
            <button
              key={src}
              type="button"
              className="gallery-case-dot"
              aria-label={`Show ${title}, image ${dotIndex + 1} of ${count}`}
              aria-pressed={dotIndex === index}
              aria-controls="gallery-active-image"
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
      )}

      <div className="gallery-case-stack">
        {safeImages.map((src, imageIndex) => (
          <button
            key={src}
            type="button"
            className="gallery-case-frame"
            onClick={() => setZoom(imageIndex)}
            aria-label={`Open ${title}, image ${imageIndex + 1} of ${count}`}
          >
            <Image
              src={src}
              alt={`${title} — image ${imageIndex + 1} of ${count}`}
              fill
              loading={imageIndex === 0 ? "eager" : "lazy"}
              fetchPriority={imageIndex === 0 ? "high" : "auto"}
              sizes="(min-width: 900px) 46vw, 1px"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      {zoom !== null && (
        <ZoomOverlay
          images={[...safeImages]}
          startIndex={zoom}
          onClose={closeZoom}
          onIndexChange={setZoom}
          title={title}
        />
      )}
    </>
  )
}
