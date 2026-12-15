// components/quote-calculator/cart-bridge.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useEffect } from "react"
import {
  announceQuoteItemAdded, cartWithItem, cartWithStep, isItemAdd, isItemRef,
  isQuoteWidgetMounted, readQuoteCart, writeQuoteCart,
} from "./cart-store"

// ── Site-wide quote cart bridge ────────────────────────────────────────────
// Mounted once in app/layout.tsx. Pricing page, service modal and service
// cards all fire "abh:add-to-quote", but the calculator itself only exists on
// /tools/quote, so those adds used to vanish. This writes them straight to the
// shared cart whenever the calculator isn't mounted. When it IS mounted, the
// calculator handles events itself and this component stays idle.
export function QuoteCartBridge() {
  useEffect(() => {
    const onAdd = (event: Event) => {
      if (isQuoteWidgetMounted()) return
      const detail = (event as CustomEvent).detail
      if (!isItemAdd(detail)) return
      const next = cartWithItem(readQuoteCart(), detail.hubId, detail.sectionTitle, detail.name, detail.price)
      writeQuoteCart(next.items)
      announceQuoteItemAdded(detail.hubId)
    }

    const onRemove = (event: Event) => {
      if (isQuoteWidgetMounted()) return
      const detail = (event as CustomEvent).detail
      if (!isItemRef(detail)) return
      writeQuoteCart(cartWithStep(readQuoteCart(), `${detail.hubId}-${detail.sectionTitle}-${detail.name}`, -1))
    }

    const onStep = (event: Event) => {
      if (isQuoteWidgetMounted()) return
      const detail = (event as CustomEvent<{ id?: unknown; delta?: unknown }>).detail
      if (typeof detail?.id !== "string" || typeof detail?.delta !== "number" || !Number.isSafeInteger(detail.delta) || Math.abs(detail.delta) > 100000) return
      writeQuoteCart(cartWithStep(readQuoteCart(), detail.id, detail.delta))
    }

    window.addEventListener("abh:add-to-quote", onAdd)
    window.addEventListener("abh:remove-from-quote", onRemove)
    window.addEventListener("abh:step-quote-qty", onStep)
    return () => {
      window.removeEventListener("abh:add-to-quote", onAdd)
      window.removeEventListener("abh:remove-from-quote", onRemove)
      window.removeEventListener("abh:step-quote-qty", onStep)
    }
  }, [])

  return null
}
