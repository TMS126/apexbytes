// components/quote-calculator/cart-store.ts
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { HubId } from "@/lib/data"
import { CartItem, HUB_ORDER, STORAGE_KEY, normalizeCartItems, parsePrice } from "./lib"

// ── Event names ────────────────────────────────────────────────────────────
export const QUOTE_CART_CHANGED = "abh:quote-cart-changed"
export const QUOTE_ITEM_ADDED = "abh:quote-item-added"

// ── Widget presence ────────────────────────────────────────────────────────
// While the full calculator is mounted it owns the cart; the site-wide bridge
// stays idle. This is what guarantees an event is never handled twice.
let widgetCount = 0
export function registerQuoteWidget(): () => void {
  widgetCount += 1
  return () => { widgetCount = Math.max(0, widgetCount - 1) }
}
export function isQuoteWidgetMounted(): boolean {
  return widgetCount > 0
}

// ── Storage ────────────────────────────────────────────────────────────────
export function readQuoteCart(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? normalizeCartItems(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export function writeQuoteCart(items: CartItem[]): void {
  if (typeof window === "undefined") return
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
  window.dispatchEvent(new Event(QUOTE_CART_CHANGED))
}

export function announceQuoteItemAdded(hubId: HubId): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(QUOTE_ITEM_ADDED, { detail: { hubId } }))
}

// ── Event payload guards ───────────────────────────────────────────────────
export type QuoteItemRef = { hubId: HubId; sectionTitle: string; name: string }
export type QuoteItemAdd = QuoteItemRef & { price: string }

export function isItemRef(value: unknown): value is QuoteItemRef {
  const d = value as Partial<QuoteItemRef> | null
  return !!d && typeof d.hubId === "string" && HUB_ORDER.includes(d.hubId as HubId) &&
    typeof d.sectionTitle === "string" && typeof d.name === "string"
}
export function isItemAdd(value: unknown): value is QuoteItemAdd {
  return isItemRef(value) && typeof (value as Partial<QuoteItemAdd>).price === "string"
}

// ── Pure cart operations ───────────────────────────────────────────────────
const MAX_QTY = 100000

export function cartWithItem(
  items: CartItem[], hubId: HubId, sectionTitle: string, name: string, price: string
): { items: CartItem[]; id: string; qty: number } {
  const { amount, unit } = parsePrice(price)
  const id = `${hubId}-${sectionTitle}-${name}`
  const existing = items.find((i) => i.id === id)
  if (existing) {
    const qty = Math.min(MAX_QTY, existing.qty + 1)
    return { id, qty, items: items.map((i) => (i.id === id ? { ...i, qty } : i)) }
  }
  return { id, qty: 1, items: [...items, { id, hubId, sectionTitle, name, unitPrice: amount, unit, qty: 1 }] }
}

export function cartWithStep(items: CartItem[], id: string, delta: number): CartItem[] {
  return items.flatMap((i) => {
    if (i.id !== id) return [i]
    const qty = Math.min(MAX_QTY, (i.qty || 1) + delta)
    return qty < 1 ? [] : [{ ...i, qty }]
  })
}

// ── React hooks ────────────────────────────────────────────────────────────
function subscribe(onChange: () => void) {
  window.addEventListener(QUOTE_CART_CHANGED, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(QUOTE_CART_CHANGED, onChange)
    window.removeEventListener("storage", onChange)
  }
}
function getSnapshot(): string {
  try { return localStorage.getItem(STORAGE_KEY) ?? "" } catch { return "" }
}

/** Live cart for read-only consumers (navbar button). Server snapshot is empty. */
export function useQuoteCart(): CartItem[] {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => "")
  return useMemo(() => {
    try { return raw ? normalizeCartItems(JSON.parse(raw)) : [] } catch { return [] }
  }, [raw])
}

/** Increments every time an item is added, so UI can replay a flash. */
export function useQuoteAddFlash(): number {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const onAdded = () => setCount((n) => n + 1)
    window.addEventListener(QUOTE_ITEM_ADDED, onAdded)
    return () => window.removeEventListener(QUOTE_ITEM_ADDED, onAdded)
  }, [])
  return count
}
