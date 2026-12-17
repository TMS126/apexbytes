// components/quote-calculator/footer-actions.tsx
"use client"

/* ============================================================
   FOOTER — the ONE place the total is shown, plus View / PDF /
   Send and the bottom close button (floating panel only).
   ============================================================ */

import { SealPercent, FilePdf, DownloadSimple, Eye, WhatsappLogo, X } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { CARD_DIVIDER, GLASS, LABEL } from "./shared"

interface FooterActionsProps {
  hasItems: boolean
  totalSavings: number
  total: number
  itemCount: number
  fabColor: string
  onExportPdf: () => void
  onViewQuote: () => void
  onSendQuote: () => void
  onClose: () => void
  showClose?: boolean
  embedded?: boolean
}

export function FooterActions({ hasItems, totalSavings, total, fabColor, onExportPdf, onViewQuote, onSendQuote, onClose, showClose = true, embedded = false }: FooterActionsProps) {
  return (
    <>
      {hasItems && (
        <div
          data-keep-border
          className={cn("shrink-0 bg-card text-card-foreground", embedded ? cn("p-4 md:p-5", CARD_DIVIDER) : "px-4 py-3")}
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className={LABEL}>{embedded ? "Estimated total" : "Total"}</p>
                {totalSavings > 0 && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <SealPercent size={13} weight="fill" aria-hidden="true" />
                    Saving R{totalSavings} with bulk pricing
                  </p>
                )}
              </div>
              <span className="text-2xl font-semibold tabular-nums tracking-tight" style={{ color: fabColor }}>R{total}</span>
            </div>

            <div className="flex items-stretch gap-2">
              <button
                onClick={onViewQuote}
                className={cn("abh-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-all duration-150", GLASS.btn)}
                aria-label="View quote as PDF"
                title="View quote as PDF"
              >
                <Eye size={18} weight="bold" aria-hidden="true" /><span>View</span>
              </button>
              <button
                onClick={onExportPdf}
                className={cn("group abh-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-all duration-150", GLASS.btn)}
                aria-label="Download quote as PDF"
                title="Download quote as PDF"
              >
                <span className="inline-flex items-center gap-1.5 group-hover:hidden group-focus-visible:hidden" aria-hidden="true">
                  <FilePdf size={18} weight="bold" />
                  <span>PDF</span>
                </span>
                <span className="hidden items-center gap-1.5 group-hover:inline-flex group-focus-visible:inline-flex" aria-hidden="true">
                  <DownloadSimple size={18} weight="bold" />
                  <span>Download</span>
                </span>
              </button>
              <button
                onClick={onSendQuote}
                className="abh-press flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-[var(--on-whatsapp)] transition-transform duration-150"
                style={{ backgroundColor: "var(--brand-whatsapp)" }}
              >
                <WhatsappLogo size={20} weight="fill" aria-hidden="true" /> <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showClose && <div className="shrink-0 flex justify-center bg-card py-2" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <button
          onClick={onClose}
          aria-label="Close quotation calculator"
          title="Close quotation calculator"
          className={cn("abh-press abh-icon-chip size-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground dark:hover:text-foreground transition-all duration-150", GLASS.btn)}
        >
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>}
    </>
  )
}
