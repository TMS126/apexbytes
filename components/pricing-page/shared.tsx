// components/pricing-page/shared.tsx
'use client'

// ── Imports ────────────────────────────────────────────────────────────────
import { SealPercent, FilePdf, DownloadSimple } from '@phosphor-icons/react'

// ── Bulk pricing flag — plain flag, no percent ─────────────────────────────
export function BulkBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 text-[0.68rem] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full text-muted-foreground dark:text-muted-foreground border border-border/70 dark:border-border/70"
      aria-label="Bulk pricing available"
    >
      <SealPercent size={11} weight="regular" aria-hidden="true" />
      Bulk
    </span>
  )
}

// ── PDF download pill ──────────────────────────────────────────────────────
// Site-wide light bordered pill. The PDF glyph swaps to a download arrow on
// hover / keyboard focus. Touch devices never hover, so they keep the PDF
// glyph. `ariaLabel` lets callers give a fuller accessible name that still
// contains the visible label.
export function PdfPillButton({
  label, ariaLabel, onClick, size = 'sm',
}: {
  label: string
  ariaLabel?: string
  onClick: () => void
  size?: 'sm' | 'lg'
  color?: string
}) {
  const isLg = size === 'lg'
  const iconSize = isLg ? 20 : 16

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      title={label}
      data-pill
      className={`group/pdf inline-flex items-center gap-2 rounded-full font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900 ${
        isLg ? 'px-5 py-3 text-[1.05rem]' : 'px-4 py-2 text-[0.9rem]'
      }`}
    >
      <span className="relative inline-flex shrink-0" style={{ width: iconSize, height: iconSize }} aria-hidden="true">
        <FilePdf
          size={iconSize}
          weight="regular"
          className="absolute inset-0 transition-opacity duration-150 group-hover/pdf:opacity-0 group-focus-visible/pdf:opacity-0 motion-reduce:transition-none"
        />
        <DownloadSimple
          size={iconSize}
          weight="regular"
          className="absolute inset-0 opacity-0 transition-opacity duration-150 group-hover/pdf:opacity-100 group-focus-visible/pdf:opacity-100 motion-reduce:transition-none"
        />
      </span>
      <span>{label}</span>
    </button>
  )
} 
