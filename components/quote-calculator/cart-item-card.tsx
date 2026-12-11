"use client"

import { Basket, Trash, Minus, Plus } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { HUBS } from "@/lib/data"
import { CartItem, getDisplayName, getEffectiveRate, getBulkHint, getBulkProgress } from "./lib"

interface CartItemCardProps {
  item: CartItem
  embedded?: boolean
  accent: string
  isHighlighted: boolean
  cardRef?: (el: HTMLDivElement | null) => void
  onRemove: (id: string) => void
  onSetQty?: (id: string, qty: number) => void
  onClickStep: (id: string, delta: number) => void
  onPressStart: (id: string, delta: number) => void
  onPressEnd: (id: string) => void
}

export function CartItemCard({ item, embedded = false, accent, isHighlighted, cardRef, onRemove, onSetQty, onClickStep, onPressStart, onPressEnd }: CartItemCardProps) {
  const qty = item.qty || 1
  const rate = getEffectiveRate(item.id, item.name, qty, item.unitPrice)
  const discounted = rate < item.unitPrice
  const hint = getBulkHint(item.id, item.name, qty, rate, item.unitPrice, item.unit)
  const progress = getBulkProgress(item.id, item.name, qty)
  const displayName = getDisplayName(item.sectionTitle, item.name)

  return (
    <div ref={cardRef} role="listitem" className={cn("flex min-w-0 flex-col gap-3 bg-card py-4 text-card-foreground transition-colors", embedded ? "w-full border-b border-border/70" : "w-[250px] rounded-lg p-4", isHighlighted && "bg-muted/40")}>
      <div className="flex items-start gap-2">
        <Basket size={18} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: accent }} />
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold leading-snug">{displayName}</p>
          <p className="text-sm text-muted-foreground">{HUBS[item.hubId].title}</p>
        </div>
        <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${displayName} from quote`} className="abh-press flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
          <Trash size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-full bg-secondary text-secondary-foreground">
          <button type="button" onClick={() => onClickStep(item.id, -1)} onPointerDown={() => onPressStart(item.id, -1)} onPointerUp={() => onPressEnd(item.id)} onPointerLeave={() => onPressEnd(item.id)} onPointerCancel={() => onPressEnd(item.id)} aria-label={`Decrease quantity for ${displayName}`} className="abh-press flex size-9 touch-none select-none items-center justify-center rounded-full hover:bg-muted"><Minus size={13} weight="bold" aria-hidden="true" /></button>
          <input aria-label={`Quantity for ${displayName}`} inputMode="numeric" type="number" min={1} max={100000} step={1} value={qty} onChange={(event) => onSetQty?.(item.id, Number(event.target.value))} className="abh-quote-quantity-input w-10 bg-transparent p-0 text-center text-sm font-semibold text-foreground" />
          <button type="button" onClick={() => onClickStep(item.id, 1)} onPointerDown={() => onPressStart(item.id, 1)} onPointerUp={() => onPressEnd(item.id)} onPointerLeave={() => onPressEnd(item.id)} onPointerCancel={() => onPressEnd(item.id)} aria-label={`Increase quantity for ${displayName}`} className="abh-press flex size-9 touch-none select-none items-center justify-center rounded-full hover:bg-muted"><Plus size={13} weight="bold" aria-hidden="true" /></button>
        </div>
        <div className="text-right">
          <p className="text-base font-semibold tabular-nums">R{rate * qty}</p>
          <p className="text-sm text-muted-foreground">{discounted && <span className="mr-1 line-through">R{item.unitPrice}</span>}R{rate}{item.unit ? `/${item.unit}` : " each"}</p>
        </div>
      </div>
      {(hint || progress?.showDots) && <div className="flex flex-col gap-1">
        {progress?.showDots && <div className="flex items-center gap-1" aria-hidden="true">{Array.from({ length: progress.target }).map((_, i) => <span key={i} className="size-1.5 rounded-full" style={{ backgroundColor: i < progress.current ? accent : `color-mix(in srgb, ${accent} 19%, transparent)` }} />)}<span className="ml-1 text-sm" style={{ color: accent }}>{progress.current}/{progress.target}</span></div>}
        {hint && <p className="text-sm leading-relaxed text-muted-foreground" role="status">{hint}</p>}
      </div>}
    </div>
  )
}
