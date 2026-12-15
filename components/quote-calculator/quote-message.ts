// components/quote-calculator/quote-message.ts

// ── Imports ────────────────────────────────────────────────────────────────
import { BIZ } from "@/lib/brand"
import { HUBS } from "@/lib/data"
import { CartItem, getDisplayName, getEffectiveRate, quoteTotals } from "./lib"

// ── WhatsApp quote message (moved out of index.tsx) ────────────────────────
export function buildQuoteMessage(items: CartItem[]): string {
  const t = quoteTotals(items)
  let msg = `Hi ${BIZ.name}! I'd like a quote for:\n\n`
  items.forEach((item) => {
    const qty = item.qty || 1
    const effRate = getEffectiveRate(item.id, item.name, qty, item.unitPrice)
    const qtyLabel = item.unit ? `${qty} ${item.unit}${qty > 1 ? "s" : ""}` : `x${qty}`
    const label = `${getDisplayName(item.sectionTitle, item.name)} - ${item.sectionTitle} (${HUBS[item.hubId].title})`
    msg += `• ${label} — ${qtyLabel} @ R${effRate} = R${effRate * qty}\n`
  })
  msg += `\nTotal: R${t.total}`
  if (t.savings > 0) msg += ` (saved R${t.savings} with bulk pricing)`
  return msg
}
