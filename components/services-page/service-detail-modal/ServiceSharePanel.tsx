"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, ShareNetwork, WhatsappLogo, X } from "@phosphor-icons/react"

interface ServiceSharePanelProps {
  serviceName: string
  price: string
  shareUrl: string
}

export function ServiceSharePanel({ serviceName, price, shareUrl }: ServiceSharePanelProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const shareText = `${serviceName} — ${price} at ApexBytesHub`
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const shareFromDevice = async () => {
    if (!navigator.share) return
    try {
      await navigator.share({ title: `${serviceName} | ApexBytesHub`, text: shareText, url: shareUrl })
      setOpen(false)
    } catch {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Share this service"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "service-share-panel" : undefined}
        title="Share this service"
        className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ShareNetwork size={16} weight="bold" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="service-share-panel"
          role="dialog"
          aria-label="Share service details"
          className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-[14px] border border-border bg-popover p-4 text-popover-foreground shadow-[var(--shadow-card-lift)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">ApexBytesHub · Share</p>
              <p className="mt-1 truncate text-sm font-semibold">{serviceName}</p>
              <p className="text-xs text-muted-foreground">{price}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close share panel"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="abh-wa-btn inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold"
            >
              <WhatsappLogo size={17} weight="fill" aria-hidden="true" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => void copyLink()}
              className="abh-site-cta-secondary inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold"
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copied" : "Copy service link"}
            </button>
            {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
              <button
                type="button"
                onClick={() => void shareFromDevice()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShareNetwork size={16} aria-hidden="true" />
                More share options
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
