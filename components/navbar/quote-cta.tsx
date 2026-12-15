// components/navbar/quote-cta.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import Link from "next/link"
import type { CSSProperties } from "react"
import { useTheme } from "next-themes"
import { HUB_COLORS, HubKey } from "@/lib/brand"
import { quoteTotals } from "@/components/quote-calculator/lib"
import { useQuoteAddFlash, useQuoteCart } from "@/components/quote-calculator/cart-store"

// ── Ring helper ────────────────────────────────────────────────────────────
// One equal arc per added item, in that item's hub colour. Capped so the ring
// stays readable; the newest items win.
const MAX_SEGMENTS = 12

function ringGradient(colors: string[]): string | undefined {
  if (colors.length === 0) return undefined
  if (colors.length === 1) return `linear-gradient(${colors[0]}, ${colors[0]})`
  const step = 100 / colors.length
  const stops = colors.map((c, i) => `${c} ${(i * step).toFixed(2)}% ${((i + 1) * step).toFixed(2)}%`)
  return `conic-gradient(from -90deg, ${stops.join(", ")})`
}

// ── Desktop "Get a quote" button ───────────────────────────────────────────
export function NavQuoteCta({ pathname }: { pathname: string | null }) {
  const { resolvedTheme } = useTheme()
  const items = useQuoteCart()
  const flash = useQuoteAddFlash()
  const isDark = resolvedTheme === "dark"

  const colors = items.slice(-MAX_SEGMENTS).map((item) => {
    const c = HUB_COLORS[item.hubId as HubKey]
    return isDark ? c.accentDark : c.accentLight
  })
  const ring = ringGradient(colors)
  const count = quoteTotals(items).count

  return (
    <Link
      href="/tools/quote"
      aria-current={pathname === "/tools/quote" ? "page" : undefined}
      data-has-items={count > 0 ? "true" : undefined}
      style={ring ? ({ ["--quote-ring" as string]: ring } as CSSProperties) : undefined}
      className="abh-navbar-quote-cta abh-quote-cta-ring inline-flex items-center rounded-full px-5 py-2.5 text-sm font-bold transition-transform"
    >
      {/* key remounts the label so the flash replays on every add */}
      <span key={flash} className={flash > 0 ? "abh-quote-flash" : undefined}>Get a quote</span>
      {count > 0 && <span className="sr-only"> — {count} item{count === 1 ? "" : "s"} in your quote</span>}
    </Link>
  )
}
