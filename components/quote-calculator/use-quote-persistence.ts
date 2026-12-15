// components/quote-calculator/use-quote-persistence.ts
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { Dispatch, SetStateAction, useEffect, useState } from "react"
import { HubId } from "@/lib/data"
import { CartItem, SavedQuote, STORAGE_KEY, STORAGE_KEY_SAVED, normalizeCartItems } from "./lib"
import {
  isItemAdd, isItemRef, readQuoteCart, registerQuoteWidget, writeQuoteCart,
} from "./cart-store"

// ── Cart persistence ───────────────────────────────────────────────────────
// Hydrates from the shared cart. The site-wide bridge remains the owner until
// the calculator has refreshed storage and attached its own event handlers.
// This avoids both dropped events and stale-cart writes during handoff.
export function useCartPersistence(cart: CartItem[], setCart: Dispatch<SetStateAction<CartItem[]>>, ownerActive: boolean) {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setCart(readQuoteCart())
      setHydrated(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [setCart])

  useEffect(() => {
    if (hydrated && ownerActive) writeQuoteCart(cart)
  }, [cart, hydrated, ownerActive])

  // A second tab/window can change the saved quote. Pull that change in, so this
  // tab never writes its older copy over the newer one (that lost orders).
  useEffect(() => {
    if (!hydrated) return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      setCart(readQuoteCart())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [hydrated, setCart])

  return hydrated
}

// ── Saved quotes persistence ───────────────────────────────────────────────
function normalizeSavedQuotes(value: unknown): SavedQuote[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return []
    const q = entry as Partial<SavedQuote>
    if (typeof q.id !== "string" || typeof q.name !== "string" || typeof q.savedAt !== "number") return []
    const items = normalizeCartItems(q.items)
    return items.length > 0 ? [{ id: q.id, name: q.name, savedAt: q.savedAt, items }] : []
  })
}

export function useSavedQuotes() {
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_SAVED)
        if (stored) setSavedQuotes(normalizeSavedQuotes(JSON.parse(stored)))
      } catch {}
      setHydrated(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try { localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(savedQuotes)) } catch {}
  }, [savedQuotes, hydrated])

  return [savedQuotes, setSavedQuotes] as const
}

// ── Window event bus ───────────────────────────────────────────────────────
interface QuoteEventHandlers {
  enabled: boolean
  addItem: (hubId: HubId, sectionTitle: string, name: string, price: string) => void
  stepQty: (id: string, delta: number) => void
  openCalculator: () => void
  onActivate: (items: CartItem[]) => void
}

export function useQuoteEventBus({ enabled, addItem, stepQty, openCalculator, onActivate }: QuoteEventHandlers) {
  useEffect(() => {
    if (!enabled) return
    // The global bridge remains the cart owner until these handlers are ready.
    // Refresh from storage to include any bridge-managed events received since
    // the initial hydration, then attach listeners before claiming ownership.
    onActivate(readQuoteCart())
    const onAdd = (event: Event) => {
      const detail = (event as CustomEvent).detail
      if (isItemAdd(detail)) addItem(detail.hubId, detail.sectionTitle, detail.name, detail.price)
    }
    const onRemove = (event: Event) => {
      const detail = (event as CustomEvent).detail
      if (isItemRef(detail)) stepQty(`${detail.hubId}-${detail.sectionTitle}-${detail.name}`, -1)
    }
    const onStep = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: unknown; delta?: unknown }>).detail
      if (typeof detail?.id === "string" && typeof detail?.delta === "number") stepQty(detail.id, detail.delta)
    }
    window.addEventListener("abh:add-to-quote", onAdd)
    window.addEventListener("abh:remove-from-quote", onRemove)
    window.addEventListener("abh:step-quote-qty", onStep)
    window.addEventListener("abh:open-quote-calculator", openCalculator)
    const release = registerQuoteWidget()
    return () => {
      window.removeEventListener("abh:add-to-quote", onAdd)
      window.removeEventListener("abh:remove-from-quote", onRemove)
      window.removeEventListener("abh:step-quote-qty", onStep)
      window.removeEventListener("abh:open-quote-calculator", openCalculator)
      release()
    }
  }, [enabled, addItem, stepQty, openCalculator, onActivate])
}
