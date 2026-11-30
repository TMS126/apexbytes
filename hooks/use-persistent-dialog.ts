"use client"

import { useEffect, useState } from "react"

const STORAGE_PREFIX = "abh:dialog:"

function wasReloaded() {
  if (typeof performance === "undefined") return false
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
  return navigation?.type === "reload"
}

/**
 * Keeps a dialog open through a full page refresh, without reopening it on an
 * ordinary client-side revisit. The saved flag is scoped by `key`; closing the
 * dialog clears it.
 */
export function usePersistentDialog(key: string, initialState = false) {
  const [open, setOpen] = useState(initialState)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let restored = false
    try {
      restored = wasReloaded() && window.sessionStorage.getItem(`${STORAGE_PREFIX}${key}`) === "1"
    } catch {
      restored = false
    }
    const frame = requestAnimationFrame(() => {
      if (restored) setOpen(true)
      setReady(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [key])

  useEffect(() => {
    if (!ready) return
    try {
      if (open) window.sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, "1")
      else window.sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`)
    } catch {
      // Storage can be unavailable in private modes; the dialog still works.
    }
  }, [key, open, ready])

  return [open, setOpen] as const
}
