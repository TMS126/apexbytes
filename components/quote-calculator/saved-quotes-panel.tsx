// components/quote-calculator/saved-quotes-panel.tsx
"use client"

/* ============================================================
   SAVED QUOTES — collapsible list of previously saved carts.
   Each saved quote is its own container card.
   ============================================================ */

import { BookmarkSimple, CaretDown, Trash } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { CARD_BOX, LABEL } from "./shared"
import { SavedQuote, quoteTotals } from "./lib"

interface SavedQuotesPanelProps {
  savedQuotes: SavedQuote[]
  showSavedList: boolean
  setShowSavedList: (fn: (v: boolean) => boolean) => void
  fabColor: string
  fabTextColor: string
  onLoad: (q: SavedQuote) => void
  onDelete: (id: string) => void
  embedded?: boolean
}

export function SavedQuotesPanel({
  savedQuotes, showSavedList, setShowSavedList, fabColor, fabTextColor, onLoad, onDelete, embedded = false,
}: SavedQuotesPanelProps) {
  if (savedQuotes.length === 0) return null

  return (
    <div
      data-keep-border
      className={cn(embedded ? "rounded-lg border border-[var(--line-rule)] bg-card p-4 md:p-5" : "px-4 pt-4")}
    >
      <button
        onClick={() => setShowSavedList(v => !v)}
        aria-expanded={showSavedList}
        aria-controls="saved-quotes-panel"
        className={cn("flex min-h-11 w-full items-center justify-between gap-2", LABEL)}
      >
        <span className="flex items-center gap-1.5"><BookmarkSimple size={14} weight="bold" aria-hidden="true" /> Saved quotes ({savedQuotes.length})</span>
        <CaretDown size={14} className={cn("transition-transform duration-200", showSavedList ? "rotate-180" : "rotate-0")} aria-hidden="true" />
      </button>
      <div id="saved-quotes-panel" inert={!showSavedList} className={cn("grid min-h-0 transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", showSavedList ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-3 pt-3">
            {savedQuotes.map(q => {
              const t = quoteTotals(q.items)
              return (
                <div key={q.id} data-keep-border className={cn("flex items-center justify-between gap-3 p-3", CARD_BOX)}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{q.name}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">{t.count} item{t.count === 1 ? "" : "s"} · R{t.total}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button onClick={() => onLoad(q)} className="abh-press h-10 rounded-full px-4 text-sm font-semibold" style={{ backgroundColor: fabColor, color: fabTextColor }}>Load</button>
                    <button onClick={() => onDelete(q.id)} aria-label={`Delete saved quote ${q.name}`} className="abh-press flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-red-500"><Trash size={16} weight="bold" aria-hidden="true" /></button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
