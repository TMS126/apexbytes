// components/quote-calculator/cart-item-card.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { Basket, Trash, Minus, Plus } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { HUBS } from "@/lib/data"
import { CartItem, getDisplayName, getEffectiveRate, getBulkHint, getBulkProgress } from "./lib"
import { QUOTE_GRID_COLS } from "./quote-grid"

// ── Types ──────────────────────────────────────────────────────────────────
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

// ── Cart item card ─────────────────────────────────────────────────────────
// Embedded desktop layout is an explicit grid: every cell names its column AND
// row, so nothing relies on auto-placement and nothing can overlap. Columns
// are shared with the header row via QUOTE_GRID_COLS.
//   row 1: basket | service | unit | qty | total | remove
//   row 2:        | bulk progress + hint (spans service → remove)
export function CartItemCard({
  item, embedded = false, accent, isHighlighted, cardRef,
  onRemove, onSetQty, onClickStep, onPressStart, onPressEnd,
}: CartItemCardProps) {
  const qty = item.qty || 1
  const effRate = getEffectiveRate(item.id, item.name, qty, item.unitPrice)
  const lineTotal = effRate * qty
  const discounted = effRate < item.unitPrice
  const hint = getBulkHint(item.id, item.name, qty, effRate, item.unitPrice, item.unit)
  const progress = getBulkProgress(item.id, item.name, qty)
  const displayName = getDisplayName(item.sectionTitle, item.name)
  const hubLabel = HUBS[item.hubId].title
  const hasExtras = !!progress?.showDots || !!hint

  return (
    <div
      ref={cardRef}
      role="listitem"
      className={cn(
        "relative shrink-0 bg-card p-3.5 space-y-2 transition-[background-color] duration-200 ease-out motion-reduce:transition-none",
        embedded
          ? cn("w-full rounded-none border-b border-border/70 md:grid md:items-center md:gap-x-4 md:gap-y-1 md:space-y-0 md:px-4", QUOTE_GRID_COLS)
          : "w-[250px] rounded-lg snap-start",
        "focus-within:ring-1 focus-within:ring-[var(--hub-accent)]"
      )}
      style={isHighlighted ? { ["--tw-ring-color" as unknown as keyof import("react").CSSProperties]: accent } : undefined}
    >
      {/* ── Head: basket + name + remove (flattened into the grid on desktop) ── */}
      <div className={cn("flex items-start gap-2", embedded && "md:contents")}>
        <span
          aria-hidden="true"
          className={cn("mt-0.5 flex shrink-0 items-center justify-center", embedded && "md:col-start-1 md:row-start-1 md:mt-0 md:justify-self-center")}
          style={{ color: accent }}
        >
          <Basket size={18} weight="regular" />
        </span>
        <div className={cn("min-w-0 flex-1", embedded && "md:col-start-2 md:row-start-1")}>
          <p className="break-words text-base font-medium leading-tight text-foreground dark:text-foreground">{displayName}</p>
          <p className="mt-0.5 text-sm font-medium" style={{ color: accent }}>{hubLabel}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${displayName} from quote`}
          className={cn("abh-press shrink-0 text-muted-foreground transition-colors duration-150 hover:text-red-500", embedded && "md:col-start-6 md:row-start-1 md:justify-self-center")}
        >
          <Trash size={14} weight="regular" aria-hidden="true" />
        </button>
      </div>

      {/* ── Unit price ── */}
      <div className={cn("flex items-center gap-2 text-base", embedded && "md:col-start-3 md:row-start-1 md:block md:text-sm")}>
        {discounted && <span className="text-red-400 line-through">R{item.unitPrice}{item.unit ? `/${item.unit}` : ""}</span>}
        <span className="font-medium text-muted-foreground dark:text-foreground" style={{ color: discounted ? accent : undefined }}>R{effRate}{item.unit ? `/${item.unit}` : ""}</span>
      </div>

      {/* ── Quantity (+ line total on mobile) ── */}
      <div className={cn("flex items-center justify-between gap-3", embedded && "md:col-start-4 md:row-start-1 md:justify-self-start")}>
        <div className="flex items-center overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
          <button
            type="button"
            onClick={() => onClickStep(item.id, -1)}
            onPointerDown={() => onPressStart(item.id, -1)}
            onPointerUp={() => onPressEnd(item.id)}
            onPointerLeave={() => onPressEnd(item.id)}
            onPointerCancel={() => onPressEnd(item.id)}
            aria-label={`Decrease quantity for ${displayName}`}
            className="abh-press flex h-9 w-9 touch-none select-none items-center justify-center transition-colors duration-150 active:bg-black/10 dark:active:bg-white/20"
          >
            <Minus size={13} weight="regular" aria-hidden="true" />
          </button>
          <input
            aria-label={`Quantity for ${displayName}`}
            inputMode="numeric"
            type="number"
            min={1}
            value={qty}
            onChange={(event) => onSetQty?.(item.id, Math.max(1, Number(event.target.value) || 1))}
            className="abh-quote-quantity-input w-8 border-0 border-b border-foreground/20 bg-transparent p-0 text-center text-base font-medium text-foreground outline-none dark:text-foreground"
          />
          <button
            type="button"
            onClick={() => onClickStep(item.id, 1)}
            onPointerDown={() => onPressStart(item.id, 1)}
            onPointerUp={() => onPressEnd(item.id)}
            onPointerLeave={() => onPressEnd(item.id)}
            onPointerCancel={() => onPressEnd(item.id)}
            aria-label={`Increase quantity for ${displayName}`}
            className="abh-press flex h-9 w-9 touch-none select-none items-center justify-center transition-colors duration-150 active:bg-black/10 dark:active:bg-white/20"
          >
            <Plus size={13} weight="regular" aria-hidden="true" />
          </button>
        </div>
        <span className={cn("text-base font-medium text-foreground dark:text-foreground", embedded && "md:hidden")}>R{lineTotal}</span>
      </div>

      {/* ── Line total (desktop column) ── */}
      {embedded && (
        <span className="hidden text-right text-base font-medium tabular-nums text-foreground dark:text-foreground md:col-start-5 md:row-start-1 md:block">R{lineTotal}</span>
      )}

      {/* ── Bulk progress + hint ── */}
      {hasExtras && (
        <div className={cn("space-y-1", embedded && "md:col-span-5 md:col-start-2 md:row-start-2 md:flex md:items-center md:justify-between md:gap-4 md:space-y-0")}>
          {progress?.showDots && (
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: progress.target }).map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: i < progress.current ? accent : `color-mix(in srgb, ${accent} 19%, transparent)` }}
                />
              ))}
              <span className="ml-1 text-xs font-medium" style={{ color: accent }}>
                {progress.current}/{progress.target}
              </span>
            </div>
          )}
          {hint && (
            <p className={cn("text-xs font-medium leading-snug", discounted ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")} role="status">
              {hint}
            </p>
          )}
        </div>
      )}
    </div>
  )
} 
