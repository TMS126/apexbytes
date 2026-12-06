// components/quote-calculator/cart-summary-bar.tsx
"use client"

/* ============================================================
   CART SUMMARY BAR — sticky undo toast, view/save/clear controls,
   and the item list (chip strip, or the aligned grid when embedded)
   ============================================================ */

// ── Imports ────────────────────────────────────────────────────────────────
import { AnimatePresence, motion } from "framer-motion"
import { ArrowCounterClockwise, FloppyDisk, Trash } from "@phosphor-icons/react"
import { HubId } from "@/lib/data"
import { cn } from "@/lib/utils"
import { CartItem, getDisplayName } from "./lib"
import { CartItemChip } from "./cart-item-chip"
import { CartItemCard } from "./cart-item-card"
import { QUOTE_GRID_COLS } from "./quote-grid"

// ── Types ──────────────────────────────────────────────────────────────────
interface UndoStack {
  kind: "remove" | "clear" | "saved"
  item?: CartItem
  quote?: { name: string }
}

interface CartSummaryBarProps {
  embedded?: boolean
  isDark: boolean
  fabColor: string
  fabTextColor: string
  itemCount: number
  total: number
  cart: CartItem[]
  showSaveForm: boolean
  setShowSaveForm: (fn: (v: boolean) => boolean) => void
  saveNameDraft: string
  setSaveNameDraft: (v: string) => void
  confirmSaveQuote: () => void
  clearCart: () => void
  undoStack: UndoStack | null
  undoRemove: () => void
  highlightId: string | null
  chipRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>
  getAccent: (id: HubId) => string
  removeItem: (id: string) => void
  onSetQty: (id: string, qty: number) => void
  handleClickStep: (id: string, delta: number) => void
  handlePressStart: (id: string, delta: number) => void
  handlePressEnd: (id: string) => void
}

// ── Cart summary bar ───────────────────────────────────────────────────────
export function CartSummaryBar({
  embedded = false, fabColor, fabTextColor, itemCount, total, cart,
  showSaveForm, setShowSaveForm, saveNameDraft, setSaveNameDraft, confirmSaveQuote, clearCart,
  undoStack, undoRemove, highlightId, chipRefs, getAccent,
  removeItem, onSetQty, handleClickStep, handlePressStart, handlePressEnd,
}: CartSummaryBarProps) {
  return (
    <>
      {/* ── Undo toast ── */}
      {undoStack && (
        <div className="sticky top-0 z-20 border-b border-border bg-card p-3">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-foreground p-2.5 text-background animate-in fade-in slide-in-from-top-1 duration-200">
            <span className="truncate text-[0.7rem] font-medium">
              {undoStack.kind === "remove" && undoStack.item
                ? `${getDisplayName(undoStack.item.sectionTitle, undoStack.item.name)} removed`
                : undoStack.kind === "clear" ? "Quote cleared" : `${undoStack.quote?.name ?? "Saved quote"} deleted`}
            </span>
            <button
              type="button"
              onClick={undoRemove}
              className="abh-press flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wider transition-colors hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"
            >
              <ArrowCounterClockwise size={12} weight="regular" aria-hidden="true" /> Undo
            </button>
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {embedded && cart.length === 0 && (
        <div className="rounded-lg bg-card p-5 text-center text-sm text-muted-foreground" role="status">
          Your quote is empty. Choose a service below to add it here.
        </div>
      )}

      {cart.length > 0 && (
        <div className={cn("z-10 bg-card", embedded ? "md:sticky md:top-0 md:rounded-none md:shadow-none" : "sticky top-0")}>
          <div className="space-y-2.5 p-4 md:p-5">
            {/* ── Title + save/clear ── */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Your Quote · {itemCount} item{itemCount === 1 ? "" : "s"} · R{total}
              </span>
              <div className="flex shrink-0 items-center gap-1 rounded-full bg-muted/80 p-1 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setShowSaveForm(v => !v)}
                  aria-label="Save quote"
                  title="Save quote"
                  className="abh-press abh-icon-chip flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-foreground dark:text-muted-foreground dark:hover:bg-white/10 dark:hover:text-foreground"
                >
                  <FloppyDisk size={14} weight="regular" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  aria-label="Clear quote"
                  title="Clear quote"
                  className="abh-press abh-icon-chip flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-red-500 dark:text-muted-foreground dark:hover:bg-white/10"
                >
                  <Trash size={14} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ── Save form ── */}
            {showSaveForm && (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/45 p-2 animate-in fade-in slide-in-from-top-1 duration-150">
                <label htmlFor="save-quote-name" className="sr-only">Name this quote (optional)</label>
                <input
                  id="save-quote-name"
                  autoFocus
                  value={saveNameDraft}
                  onChange={e => setSaveNameDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") confirmSaveQuote() }}
                  placeholder="Name this quote (optional)"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground outline-none focus:border-[var(--card-rule)] focus:ring-2 focus:ring-[var(--card-rule)]/20"
                />
                <button
                  type="button"
                  onClick={confirmSaveQuote}
                  className="abh-press shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium"
                  style={{ backgroundColor: fabColor, color: fabTextColor }}
                >
                  Save
                </button>
              </div>
            )}

            {/* ── Column header (same template as every item row) ── */}
            {embedded && (
              <div
                aria-hidden="true"
                className={cn("hidden items-center gap-x-4 rounded-lg bg-muted/70 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid", QUOTE_GRID_COLS)}
              >
                <span />
                <span>Service</span>
                <span>Unit</span>
                <span>Qty</span>
                <span className="text-right">Total</span>
                <span />
              </div>
            )}

            {/* ── Items ── */}
            <div
              role="list"
              aria-label="Items in your quote"
              className={cn(
                "gap-2.5 pb-1",
                embedded ? "grid grid-cols-1 gap-0 overflow-visible" : "abh-chip-strip flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
              )}
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* AUDIT FIX (overlap): "popLayout" pulls a removed row out of flow
                  while it fades, and `layout` + scale made neighbouring rows
                  slide over each other. The embedded grid now uses plain fades
                  in normal flow; only the chip strip keeps the layout animation. */}
              <AnimatePresence initial={false} mode={embedded ? "sync" : "popLayout"}>
                {cart.map(item => (
                  <motion.div
                    key={item.id}
                    layout={!embedded}
                    initial={embedded ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                    animate={embedded ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={embedded ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.18 }}
                    className={embedded ? "w-full" : "shrink-0 snap-start"}
                  >
                    {embedded ? (
                      <CartItemCard
                        item={item}
                        embedded={embedded}
                        accent={getAccent(item.hubId)}
                        isHighlighted={highlightId === item.id}
                        cardRef={(el) => { chipRefs.current[item.id] = el }}
                        onRemove={removeItem}
                        onSetQty={onSetQty}
                        onClickStep={handleClickStep}
                        onPressStart={handlePressStart}
                        onPressEnd={handlePressEnd}
                      />
                    ) : (
                      <CartItemChip
                        item={item}
                        accent={getAccent(item.hubId)}
                        isHighlighted={highlightId === item.id}
                        chipRef={(el) => { chipRefs.current[item.id] = el }}
                        onRemove={removeItem}
                        onClickStep={handleClickStep}
                        onPressStart={handlePressStart}
                        onPressEnd={handlePressEnd}
                      />
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </>
  )
                   } 
