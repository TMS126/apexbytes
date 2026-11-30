// components/about/naked-traderz-reveal.tsx
"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Image from "next/image"
import { X, Sparkle } from "@phosphor-icons/react"
import { BRAND } from "@/lib/brand"
import { useFocusTrap } from "@/components/services-page/shared"
import { usePersistentDialog } from "@/hooks/use-persistent-dialog"

interface TheNakedTradersZARevealProps {
  accentColor?: string
  accentOrange?: string
}

export function TheNakedTradersZAReveal({
  accentColor = BRAND.blue,
  accentOrange = BRAND.orangeDark,
}: TheNakedTradersZARevealProps) {
  const [modalOpen, setModalOpen] = usePersistentDialog("naked-traderz")
  const [animateIn, setAnimateIn] = useState(false)
  const [thumbnailHovered, setThumbnailHovered] = useState(false)
  const [thumbnailPinned, setThumbnailPinned] = useState(false)
  const thumbnailOpen = thumbnailHovered || thumbnailPinned

  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useFocusTrap(modalOpen, dialogRef)

  const openModal = useCallback(() => {
    setModalOpen(true)
  }, [setModalOpen])

  const closeModal = useCallback(() => {
    setAnimateIn(false)
    setModalOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }, [setModalOpen])

  useEffect(() => {
    if (!modalOpen) return
    const raf = requestAnimationFrame(() => setAnimateIn(true))
    return () => cancelAnimationFrame(raf)
  }, [modalOpen])

  useEffect(() => {
    if (!modalOpen) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal()
    }
    document.addEventListener("keydown", handleKey)
    document.body.style.overflow = "hidden"
    closeBtnRef.current?.focus()
    return () => {
      document.removeEventListener("keydown", handleKey)
      document.body.style.overflow = ""
    }
  }, [modalOpen, closeModal])

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setThumbnailHovered(true)}
      onMouseLeave={() => setThumbnailHovered(false)}
      onFocus={() => setThumbnailHovered(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setThumbnailHovered(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (thumbnailPinned) {
            setThumbnailPinned(false)
            setThumbnailHovered(false)
          } else {
            setThumbnailPinned(true)
          }
        }}
        aria-expanded={thumbnailOpen}
        aria-controls="nt-thumb-preview"
        aria-label="The Naked Traders ZA — show the original logo thumbnail"
        className="underline decoration-dotted decoration-1 underline-offset-2 font-medium outline-none rounded-sm focus-visible:ring-2"
        style={{ color: "var(--link-foreground)", textDecorationColor: "var(--link-foreground)" }}
      >
        The Naked Traders ZA
      </button>

      {thumbnailOpen && (
        <span
          id="nt-thumb-preview"
          className="absolute left-1/2 top-full z-[70] mt-2 block w-[min(15rem,calc(100vw-2rem))] -translate-x-1/2 rounded-[14px] border border-border bg-background p-2 text-left shadow-xl"
        >
          <span className="relative block aspect-square overflow-hidden rounded-[10px] bg-black">
            <Image
              src="/nto.webp"
              alt="The Naked Traders ZA original logo thumbnail"
              fill
              sizes="240px"
              className="object-contain p-3"
            />
          </span>
          <span className="mt-2 flex items-center justify-between gap-2 px-1 pb-1">
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-foreground">Original logo</span>
              <span className="block text-[0.68rem] text-muted-foreground">1st ever design</span>
            </span>
            <span className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={openModal}
                aria-haspopup="dialog"
                className="rounded-full px-2.5 py-1.5 text-[0.7rem] font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                View full
              </button>
              <button
                type="button"
                onClick={() => {
                  setThumbnailPinned(false)
                  setThumbnailHovered(false)
                }}
                aria-label="Close logo thumbnail"
                className="abh-close-chip flex size-7 items-center justify-center rounded-full"
              >
                <X size={12} weight="bold" aria-hidden="true" />
              </button>
            </span>
          </span>
        </span>
      )}

      {modalOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="nt-modal-title" className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/20 transition-opacity duration-500 ease-out"
            style={{ opacity: animateIn ? 1 : 0 }}
            onClick={closeModal}
            aria-hidden="true"
          />
          <div
            ref={dialogRef}
            className="relative w-full max-w-sm rounded-[14px] bg-[var(--surface-modal)] p-3 shadow-2xl sm:max-w-xl sm:p-5 transition-all duration-500"
            style={{
              opacity: animateIn ? 1 : 0,
              transform: animateIn ? "translateY(0) scale(1)" : "translateY(8px) scale(0.94)",
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div className="mb-3 flex items-center justify-end">
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                aria-label="Close logo preview"
                className="abh-close-chip flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground outline-none focus-visible:ring-2"
                style={{ ["--tw-ring-color" as string]: accentColor }}
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-black p-5 shadow-xl ring-1 ring-white/15 sm:p-8">
              <Image src="/nto.webp" alt="The Naked Traders ZA original logo" fill sizes="(max-width: 768px) 92vw, 560px" className="object-contain p-5 transition-transform duration-700 ease-out sm:p-8" />
            </div>
            <div className="px-1 pb-1 pt-5 sm:px-2 sm:pt-6">
              <div className="mb-2 flex items-center gap-2">
                <Sparkle size={14} weight="regular" style={{ color: accentOrange }} aria-hidden="true" />
                <span className="abh-eyebrow">1st Ever Logo</span>
              </div>
              <h3 id="nt-modal-title" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">The Naked Traders ZA</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">The original market trading group identity, built for forex and CFD trading.</p>
            </div>
          </div>
        </div>
      )}
    </span>
  )
}
