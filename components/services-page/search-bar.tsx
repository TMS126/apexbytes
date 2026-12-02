// components/services-page/search-bar.tsx
// 1) import: add useEffect
import { useState, useMemo, useRef, useEffect, useLayoutEffect, useSyncExternalStore } from "react"

// 2) next to containerRef, add:
const panelRef = useRef<HTMLDivElement>(null)

// 3) above `const pick = …`, add:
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

// 4) on <ExpandingSearch …>
onChange={(v) => { setQuery(v); setFocused(true) }}

// 5) on the portaled results <div>, add:
ref={panelRef} 
