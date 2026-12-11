// components/quote-calculator/mobile-quote-bar.tsx   (NEW FILE)
"use client"

/* ============================================================
   MOBILE QUOTE BAR — phone only, embedded quote page only.
   Shows item count + total and a "Review quote" button that
   jumps to the quote panel. It hides itself while the quote
   panel is on screen, so the total never shows twice.
   The bar's background lives on a plain wrapper <div> (not on
   the button), so global button styles cannot strip it.
   ============================================================ */

import { useEffect, useState } from "react"
import { ArrowDown } from "@phosphor-icons/react"

interface MobileQuoteBarProps {
  itemCount: number
  total: number
  fabColor: string
  fabTextColor: string
  targetId: string
}

export function MobileQuoteBar({ itemCount, total, fabColor, fabTextColor, targetId }: MobileQuoteBarProps) {
  const [panelVisible, setPanelVisible] = useState(false)

  useEffect(() => {
    const el = document.getElementById(targetId)
    if (!el || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => setPanelVisible(entry.isIntersecting), { threshold: 0.2 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [targetId])

  if (panelVisible) return null

  const jump = () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    document.getElementById(targetId)?.scrollIntoView({ behavior, block: "start" })
  }

  return (
    <div
      data-keep-border
      className="fixed inset-x-0 bottom-0 z-[9990] border-t border-[var(--line-rule)] bg-background lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{itemCount} item{itemCount === 1 ? "" : "s"}</p>
          <p className="text-xl font-semibold tabular-nums leading-tight" style={{ color: fabColor }}>R{total}</p>
        </div>
        <button
          type="button"
          onClick={jump}
          className="abh-press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold"
          style={{ backgroundColor: fabColor, color: fabTextColor }}
        >
          Review quote <ArrowDown size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
