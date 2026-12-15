// components/quote-calculator/cart-summary-bar.tsx
"use client"

/* ============================================================
   CART SUMMARY BAR — undo toast, "Your quote" heading with
   save/clear, and the item list (chip strip when floating,
   stack of container cards when embedded).
   The total is NOT shown here any more — it lives once, in the footer.
   ============================================================ */

// ── Imports ────────────────────────────────────────────────────────────────
import { AnimatePresence, motion } from "framer-motion"
import { ArrowCounterClockwise, FloppyDisk, Trash } from "@phosphor-icons/react"
import { HubId } from "@/lib/data"
import { cn } from "@/lib/utils"
import { CartItem, getDisplayName } from "./lib"
import { CartItemChip } from "./cart-item-chip"
import { CartItemCard } from "./cart-item-card"
import { CARD_BOX, LABEL } from "./shared"

// ── Types ──────────────────────────────────────────────────────────────────
interface UndoStack {
  kind: "remove" | "clear" | "saved" | "load"
  item?: CartItem
  quote?: { name: string }
}

interface CartSummaryBarProps {
  embedded?: boolean
  isDark: boolean
  fabColor: string
  fabTextColor: string
  itemCount: number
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

function undoMessage(undoStack: UndoStack): string {
  if (undoStack.kind === "remove" && undoStack.item) return `${getDisplayName(undoStack.item.sectionTitle, undoStack.item.name)} removed`
  if (undoStack.kind === "clear") return "Quote cleared"
  if (undoStack.kind === "load") return "Saved quote loaded"
  return `${undoStack.quote?.name ?? "Saved quote"} deleted`
}

// ── Cart summary bar ───────────────────────────────────────────────────────
export function CartSummaryBar({
  embedded = false, fabColor, fabTextColor, itemCount, cart,
  showSaveForm, setShowSaveForm, saveNameDraft, setSaveNameDraft, confirmSaveQuote, clearCart,
  undoStack, undoRemove, highlightId, chipRefs, getAccent,
  removeItem, onSetQty, handleClickStep, handlePressStart, handlePressEnd,
}: CartSummaryBarProps) {
  return (
    <>
      {/* ── Undo toast ──
          Embedded page: fixed to the screen so it is visible wherever the change
          happened (above the phone bar). Floating panel: sticky at the top. */}
      {undoStack && (
        <div
          className={cn(
            embedded
              ? "pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+5.25rem)] z-[9995] md:inset-x-auto md:right-6 md:bottom-6 md:w-96"
              : "sticky top-0 z-20 bg-card p-3"
          )}
        >
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg bg-foreground p-2.5 pl-3.5 text-background shadow-lg animate-in fade-in slide-in-from-bottom-1 duration-200">
            <span className="truncate text-xs font-medium">{undoMessage(undoStack)}</span>
            <button
              type="button"
              onClick={undoRemove}
              className="abh-press flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-medium uppercase tracking-wider transition-colors hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"
            >
              <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" /> Undo
            </button>
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {embedded && cart.length === 0 && (
        <div className="flex flex-col gap-2 p-4 text-card-foreground md:p-5" role="status">
          <p className={LABEL}>Your quote</p>
          <p className="text-sm leading-relaxed text-muted-foreground">Your quote is empty. Choose a hub and add a service to get started.</p>
        </div>
      )}

      {cart.length > 0 && (
        <div className={cn(!embedded && "sticky top-0 z-10 bg-card")}>
          <div className="space-y-4 p-4 md:p-5">
            {/* ── Heading + save/clear ── */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className={LABEL}>Your quote</p>
                <p className="mt-1 text-sm text-muted-foreground">{itemCount} item{itemCount === 1 ? "" : "s"}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1 rounded-full bg-muted/80 p-0.5 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setShowSaveForm(v => !v)}
                  aria-label="Save quote"
                  title="Save quote"
                  className="abh-press abh-icon-chip flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-foreground dark:hover:bg-white/10"
                >
                  <FloppyDisk size={18} weight="bold" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  aria-label="Clear quote"
                  title="Clear quote"
                  className="abh-press abh-icon-chip flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-red-500 dark:hover:bg-white/10"
                >
                  <Trash size={18} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ── Save form ── */}
            {showSaveForm && (
              <div data-keep-border className={cn(CARD_BOX, "flex items-center gap-2 p-2 animate-in fade-in slide-in-from-top-1 duration-150")}>
                <label htmlFor="save-quote-name" className="sr-only">Name this quote (optional)</label>
                <input
                  id="save-quote-name"
                  autoFocus
                  maxLength={80}
                  value={saveNameDraft}
                  onChange={e => setSaveNameDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) confirmSaveQuote() }}
                  placeholder="Name this quote (optional)"
                  className="h-10 min-w-0 flex-1 bg-transparent px-2.5 text-sm font-medium text-foreground outline-none"
                />
                <button
                  type="button"
                  onClick={confirmSaveQuote}
                  className="abh-press h-10 shrink-0 rounded-lg px-4 text-sm font-semibold"
                  style={{ backgroundColor: fabColor, color: fabTextColor }}
                >
                  Save
                </button>
              </div>
            )}

            {/* ── Items ── */}
            <div
              role="list"
              aria-label="Items in your quote"
              className={cn(
                embedded ? "grid grid-cols-1 gap-3 overflow-visible" : "abh-chip-strip flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pb-1"
              )}
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Plain fades in normal flow for the embedded stack (no layout
                  animation) so neighbouring cards never slide over each other. */}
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
