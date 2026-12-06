// components/services-page/service-detail-modal/ServiceSharePanel.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState } from "react"
import { ShareNetwork } from "@phosphor-icons/react"
import { ShareSheet } from "@/components/share/share-sheet"

// ── Types ──────────────────────────────────────────────────────────────────
interface ServiceSharePanelProps {
  serviceName: string
  price: string
  shareUrl: string
}

// ── Service share trigger ──────────────────────────────────────────────────
// Same branded sheet as the gallery; replaces the old inline dropdown.
export function ServiceSharePanel({ serviceName, price, shareUrl }: ServiceSharePanelProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Share this service"
        aria-haspopup="dialog"
        title="Share this service"
        className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ShareNetwork size={16} weight="regular" aria-hidden="true" />
      </button>
      <ShareSheet
        open={open}
        onClose={() => setOpen(false)}
        url={shareUrl}
        title={serviceName}
        subtitle={price}
        text={`${serviceName} — ${price} at ApexBytesHub`}
      />
    </>
  )
} 
