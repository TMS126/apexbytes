// components/services-page/search-bar.tsx
"use client"

import { useState, useMemo, useRef, useEffect, useLayoutEffect, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { ExpandingSearch } from "@/components/expanding-search"
import { useTheme } from "next-themes"
import { HUB_COLORS, HubKey } from "@/lib/brand"
import { HUBS } from "@/lib/data"
import { HubIcon } from "./shared"
import { buildSearchIndex, SearchableService, SelectedService } from "./lib"
import { clampAnchorToViewport, getMobileSearchResultsPlacement } from "./search-bar-viewport"

export function InlineSearchBar({ onSelect }: { onSelect: (svc: SelectedService) => void }) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const [query, setQuery] = useState("")
  const [focused, setFocused] = useState(false)
  const [expanded, setExpanded] = useState(true)
  const index = useMemo(() => buildSearchIndex(), [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return index.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)).slice(0, 8)
  }, [query, index])

  const isResultsOpen = focused && expanded && query.trim().length > 0

  // AUDIT FIX: this bar lives inside a ScrollBounce wrapper, which sets
  // `will-change: transform` permanently (not just mid-animation). That
  // alone creates a new CSS stacking context, so no z-index on the old
  // absolutely-positioned results box could ever paint above the hub
  // cards grid that follows it in the DOM. Portaling to document.body
  // (same fix already used by components/ui/simple-dropdown.tsx for the
  // same class of bug) sidesteps the trap entirely. Desktop results grow
  // upward; phone results prefer opening below and flip above when the
  // keyboard or a short viewport leaves too little usable space.
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [rect, setRect] = useState<{
    top: number
    bottom: number
    left: number
    width: number
    opensDown: boolean
    isMobile: boolean
    maxHeight: number
  } | null>(null)
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)

  useLayoutEffect(() => {
    if (!isResultsOpen) return
    const update = () => {
      if (!containerRef.current) return
      const r = containerRef.current.getBoundingClientRect()
      const isMobile = window.matchMedia("(max-width: 767px)").matches
      const visualViewport = window.visualViewport
      const viewportHeight = visualViewport?.height ?? window.innerHeight
      const offsetTop = visualViewport?.offsetTop ?? 0
      const anchor = isMobile
        ? clampAnchorToViewport(r.top, r.bottom, viewportHeight, offsetTop)
        : r
      const placement = isMobile
        ? getMobileSearchResultsPlacement(anchor.top, anchor.bottom, viewportHeight, offsetTop)
        : { opensDown: false, maxHeight: 320 }
      setRect({
        top: anchor.bottom,
        bottom: window.innerHeight - anchor.top + 8,
        left: r.left,
        width: r.width,
        opensDown: placement.opensDown,
        isMobile,
        maxHeight: placement.maxHeight,
      })
    }
    update()
    const visualViewport = window.visualViewport
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    visualViewport?.addEventListener("resize", update)
    visualViewport?.addEventListener("scroll", update)
    return () => {
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
      visualViewport?.removeEventListener("resize", update)
      visualViewport?.removeEventListener("scroll", update)
    }
  }, [isResultsOpen])

  // FIX: `focused` was set on focus but never cleared, so the results panel
  // stayed open after clicking away. Close on outside press and on Escape;
  // typing again re-opens it (see onChange below).
  useEffect(() => {
    if (!isResultsOpen) return
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (containerRef.current?.contains(t) || panelRef.current?.contains(t)) return
      setFocused(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFocused(false) }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [isResultsOpen])

  const pick = (s: SearchableService) => {
    onSelect({ name: s.name, price: s.price, hubId: s.hubId, sectionTitle: s.sectionTitle, requirements: s.requirements, desc: s.description, turnaround: s.turnaround })
    setQuery("")
    setFocused(false)
    setExpanded(false)
  }

  return (
    <div ref={containerRef}>
      <ExpandingSearch
        id="inline-search-input"
        label="Find a service"
        placeholder="Search a service"
        className="abh-services-search"
        value={query}
        expanded={expanded}
        onChange={(v) => { setQuery(v); setFocused(true) }}
        onExpandedChange={(next) => {
          setExpanded(next)
          if (!next) setFocused(false)
        }}
        onFocus={() => setFocused(true)}
      />

      {isResultsOpen && rect && mounted && createPortal(
        <div
          ref={panelRef}
          style={{
            position: "fixed",
            ...(rect.opensDown ? { top: rect.top, bottom: "auto" } : { bottom: rect.bottom }),
            left: rect.left,
            width: rect.width,
            // Too little room for even one row: hide it, but keep the live count.
            ...(rect.isMobile && rect.maxHeight < 48 ? { opacity: 0, pointerEvents: "none" as const } : undefined),
          }}
          className="abh-reference-search-results z-[10000] animate-in fade-in zoom-in-95 duration-150"
        >
          <p role="status" aria-live="polite" className="sr-only">{results.length ? `${results.length} matching services.` : "No matching services found."}</p>
          {results.length > 0 ? (
            <div
              className="max-h-[320px] overflow-y-auto p-2"
              style={rect.isMobile ? { maxHeight: rect.maxHeight } : undefined}
            >
              {results.map((s, idx) => {
                const colors = HUB_COLORS[s.hubId as HubKey]
                const accent = isDark ? colors.accentDark : colors.accentLight
                return (
                  <button key={`${s.hubId}-${s.name}-${idx}`} type="button" data-keep-border onClick={() => pick(s)} className="abh-reference-search-row abh-filter-option">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `color-mix(in srgb, ${accent} 12%, var(--card))`, color: accent }}>
                      <HubIcon id={s.hubId} size={17} color="currentColor" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{s.name}</p>
                      <p className="abh-search-muted truncate text-xs">{s.sectionTitle} · {HUBS[s.hubId].title}</p>
                    </div>
                    <span className="text-sm font-medium shrink-0" style={{ color: accent }}>{s.price}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div
              className="max-h-[320px] overflow-y-auto p-5 text-center"
              style={rect.isMobile ? { maxHeight: rect.maxHeight } : undefined}
            >
              <p className="text-base font-medium text-muted-foreground dark:text-muted-foreground">No services found</p>
              <p className="text-sm font-medium text-muted-foreground dark:text-muted-foreground mt-1">Try a different word, or WhatsApp us directly.</p>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
