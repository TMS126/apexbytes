// components/pricing-page/shared.tsx
"use client"

import { SealPercent, FilePdf } from '@phosphor-icons/react'

// ── Bulk pricing flag — plain flag, no percent ──
export function BulkBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 text-[0.68rem] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
      aria-label="Bulk pricing available"
    >
      <SealPercent size={11} weight="fill" aria-hidden="true" />
      Bulk
    </span>
  )
}

// ── PDF download pill ──
// Uses the site-wide light bordered pill. Hub accents stay for hover states
// elsewhere; a download control should not shout in a solid brand colour.
export function PdfPillButton({
  label, onClick, size = 'sm',
}: {
  label: string
  onClick: () => void
  size?: 'sm' | 'lg'
  color?: string
}) {
  const isLg = size === 'lg'

  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      data-pill
      className={`inline-flex items-center gap-2 rounded-full font-medium transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900 ${
        isLg ? 'px-5 py-3 text-[1.05rem]' : 'px-4 py-2 text-[0.9rem]'
      }`}
    >
      <FilePdf size={isLg ? 20 : 16} weight="fill" aria-hidden="true" />
      <span className="abh-action-underline">{label}</span>
    </button>
  )
        } 
