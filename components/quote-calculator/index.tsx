// components/quote-calculator/index.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState, useEffect, useMemo, useRef, useCallback } from "react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { HUB_COLORS, HubKey, waLink } from "@/lib/brand"
import { HubId } from "@/lib/data"
import { useExclusiveWidget } from "@/hooks/use-exclusive-widget"
import { useScrollHide } from "@/hooks/use-scroll-hide"
import { GLASS, HOME_BLUE } from "./shared"
import { CartItem, SavedQuote, HUB_ORDER, getDisplayName, quoteTotals } from "./lib"
import { HubBrowser } from "./hub-browser"
import { exportQuotePdf } from "./pdf-export"
import { announceCalculatorState } from "@/hooks/use-calculator-open"
import { FabTrigger } from "./fab-trigger"
import { PanelHeader } from "./panel-header"
import { CartSummaryBar } from "./cart-summary-bar"
import { SavedQuotesPanel } from "./saved-quotes-panel"
import { FooterActions } from "./footer-actions"
import { MobileQuoteBar } from "./mobile-quote-bar"
import { useFocusTrap } from "@/components/services-page/shared"
import { announceQuoteItemAdded, cartWithItem } from "./cart-store"
import { useCartPersistence, useQuoteEventBus, useSavedQuotes } from "./use-quote-persistence"
import { buildQuoteMessage } from "./quote-message"

// ── Types ──────────────────────────────────────────────────────────────────
type UndoAction =
  | { kind: "remove"; item: CartItem; index: number }
  | { kind: "clear"; items: CartItem[] }
  | { kind: "load"; items: CartItem[] }
  | { kind: "saved"; quote: SavedQuote; index: number }

// ── Quote calculator widget ────────────────────────────────────────────────
export function QuoteCalculatorWidget({ embedded = false }: { embedded?: boolean } = {}) {
  // ── Theme + open state ──
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const [isOpenState, setIsOpenState, isOtherOpen] = useExclusiveWidget("calculator")
  const isOpen = embedded || isOpenState
  const setIsOpen = useMemo(() => embedded ? (() => {}) : setIsOpenState, [embedded, setIsOpenState])
  const isScrolling = useScrollHide()
  const fabVisible = !embedded && !isOpen && !isOtherOpen

  // ── Cart + UI state ──
  const [openHub, setOpenHub] = useState<HubId | null>(embedded ? "print" : null)
  const [openSections, setOpenSections] = useState<Record<HubId, number | null>>({} as Record<HubId, number | null>)
  const [cart, setCart] = useState<CartItem[]>([])
  const cartRef = useRef<CartItem[]>([])
  const [cartOwnerActive, setCartOwnerActive] = useState(false)
  const hydrated = useCartPersistence(cart, setCart, cartOwnerActive)

  const [highlightId, setHighlightId] = useState<string | null>(null)
  const chipRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [announce, setAnnounce] = useState("")
  const calculatorRef = useRef<HTMLDivElement | null>(null)
  useFocusTrap(!embedded && isOpen, calculatorRef)

  const [undoStack, setUndoStack] = useState<UndoAction | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [savedQuotes, setSavedQuotes] = useSavedQuotes()
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [saveNameDraft, setSaveNameDraft] = useState("")
  const [showSavedList, setShowSavedList] = useState(false)

  const [miniExpanded, setMiniExpanded] = useState(false)
  const hubSwipeStart = useRef<{ x: number; y: number } | null>(null)

  const pressState = useRef<Record<string, { timeout?: ReturnType<typeof setTimeout>; interval?: ReturnType<typeof setInterval>; longPressed?: boolean }>>({})

  // Mirror of the latest cart so rapid adds never read a stale render's state.
  useEffect(() => { cartRef.current = cart }, [cart])

  // ── Body scroll lock + announce open state ──
  useEffect(() => {
    document.body.style.overflow = !embedded && isOpen ? "hidden" : ""
    if (!embedded) announceCalculatorState(isOpen)
    return () => { document.body.style.overflow = ""; if (!embedded) announceCalculatorState(false) }
  }, [embedded, isOpen])

  // ── Back button + Escape (floating mode only) ──
  const wasOpenRef = useRef(false)
  useEffect(() => {
    if (!embedded && isOpen && !wasOpenRef.current) window.history.pushState({ abhCalc: true }, "")
    wasOpenRef.current = isOpen
  }, [embedded, isOpen])

  useEffect(() => {
    const onPop = () => { if (isOpen && !embedded) setIsOpen(false) }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [embedded, isOpen, setIsOpen])

  useEffect(() => {
    if (!isOpen || embedded) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        setIsOpen(false)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [embedded, isOpen, setIsOpen])

  useEffect(() => {
    if (!(isOpen || cart.length === 0)) return
    const frame = requestAnimationFrame(() => setMiniExpanded(false))
    return () => cancelAnimationFrame(frame)
  }, [isOpen, cart.length])

  // ── Scroll newly added chip into view ──
  useEffect(() => {
    if (!highlightId) return
    const id = highlightId
    let raf2: number | undefined
    const tryScroll = () => {
      const el = chipRefs.current[id]
      if (el) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
      else raf2 = requestAnimationFrame(tryScroll)
    }
    const raf1 = requestAnimationFrame(tryScroll)
    const clearT = setTimeout(() => setHighlightId(null), 900)
    return () => { cancelAnimationFrame(raf1); if (raf2 !== undefined) cancelAnimationFrame(raf2); clearTimeout(clearT) }
  }, [highlightId])

  useEffect(() => {
    const snapshot = pressState.current
    return () => {
      Object.values(snapshot).forEach(s => { if (s.timeout) clearTimeout(s.timeout); if (s.interval) clearInterval(s.interval) })
    }
  }, [])

  // ── Colours ──
  const getAccent = (id: HubId) => { const c = HUB_COLORS[id as HubKey]; return isDark ? c.accentDark : c.accentLight }
  const getSolid  = (id: HubId) => HUB_COLORS[id as HubKey].accentLight
  const titleAccent = isDark ? HUB_COLORS.design.accentDark : HUB_COLORS.design.accentLight
  const fabColor     = isDark ? HOME_BLUE.dark : HOME_BLUE.light
  const fabTextColor = "var(--home-cta-text)"

  const hubsInCart = useMemo(() => Array.from(new Set(cart.map(i => i.hubId))), [cart])

  // ── Cart actions ──
  // AUDIT FIX: the old version read `nextQty` right after setCart(updater), but
  // the updater hasn't run yet at that point, so the announcement always said
  // "now 1 in your quote". The count now comes from the cart ref.
  const addItem = useCallback((hubId: HubId, sectionTitle: string, name: string, price: string) => {
    const next = cartWithItem(cartRef.current, hubId, sectionTitle, name, price)
    cartRef.current = next.items
    setCart(next.items)
    setHighlightId(next.id)
    setAnnounce(`${getDisplayName(sectionTitle, name)} added — now ${next.qty} in your quote`)
    announceQuoteItemAdded(hubId)
  }, [])

  const removeItem = useCallback((id: string) => {
    const index = cart.findIndex(i => i.id === id)
    if (index === -1) return
    const item = cart[index]
    setCart(prev => prev.filter(i => i.id !== id))
    setUndoStack({ kind: "remove", item, index })
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = setTimeout(() => setUndoStack(null), 6000)
  }, [cart])

  const undoRemove = () => {
    if (!undoStack) return
    if (undoStack.kind === "remove") {
      setCart(prev => { const next = [...prev]; next.splice(Math.min(undoStack.index, next.length), 0, undoStack.item); return next })
    } else if (undoStack.kind === "clear" || undoStack.kind === "load") {
      setCart(undoStack.items)
    } else {
      setSavedQuotes(prev => { const next = [...prev]; next.splice(Math.min(undoStack.index, next.length), 0, undoStack.quote); return next })
    }
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    setUndoStack(null)
  }

  const stepQty = useCallback((id: string, delta: number) => {
    const current = cartRef.current
    const item = current.find(i => i.id === id)
    if (!item) return
    const newQty = Math.min(100000, item.qty + delta)
    if (newQty < 1) {
      const index = current.findIndex(i => i.id === id)
      cartRef.current = current.filter(i => i.id !== id)
      setCart(cartRef.current)
      setUndoStack({ kind: "remove", item, index })
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      undoTimerRef.current = setTimeout(() => setUndoStack(null), 6000)
      return
    }
    cartRef.current = current.map(i => i.id === id ? { ...i, qty: newQty } : i)
    setCart(cartRef.current)
  }, [])

  // ── Window events (add / remove / step / open) ──
  const openCalculator = useCallback(() => setIsOpen(true), [setIsOpen])
  const activateQuoteCart = useCallback((items: CartItem[]) => {
    cartRef.current = items
    setCart(items)
    setCartOwnerActive(true)
  }, [])
  useQuoteEventBus({ enabled: hydrated, addItem, stepQty, openCalculator, onActivate: activateQuoteCart })

  // ── Long-press steppers ──
  const HOLD_DELAY = 420
  const REPEAT_MS  = 90
  const clearPress = (id: string) => {
    const s = pressState.current[id]
    if (s?.timeout) clearTimeout(s.timeout)
    if (s?.interval) clearInterval(s.interval)
    if (s) { s.timeout = undefined; s.interval = undefined }
  }
  const handlePressStart = (id: string, delta: number) => {
    clearPress(id)
    pressState.current[id] = { longPressed: false }
    pressState.current[id].timeout = setTimeout(() => {
      pressState.current[id].longPressed = true
      stepQty(id, delta)
      pressState.current[id].interval = setInterval(() => stepQty(id, delta), REPEAT_MS)
    }, HOLD_DELAY)
  }
  const handlePressEnd = (id: string) => clearPress(id)
  const handleClickStep = (id: string, delta: number) => {
    const s = pressState.current[id]
    if (s?.longPressed) { s.longPressed = false; return }
    stepQty(id, delta)
  }

  const clearCart = () => {
    if (cart.length === 0) return
    setUndoStack({ kind: "clear", items: cart })
    setCart([])
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = setTimeout(() => setUndoStack(null), 6000)
  }

  // ── Totals ──
  const { total, savings: totalSavings, count: itemCount } = useMemo(() => quoteTotals(cart), [cart])
  const hubSubtotal = (hubId: HubId) => { const items = cart.filter(i => i.hubId === hubId); return items.length === 0 ? null : quoteTotals(items) }
  const sectionSubtotal = (hubId: HubId, sectionTitle: string) => { const items = cart.filter(i => i.hubId === hubId && i.sectionTitle === sectionTitle); return items.length === 0 ? null : quoteTotals(items) }
  const getItemQty = (id: string) => cart.find(i => i.id === id)?.qty ?? 0

  // ── Send / export ──
  const sendQuote = () => {
    // `noopener` makes window.open() return null even when the tab opens.
    // Open first so popup blocking is detectable, then sever the opener.
    const handoff = window.open(waLink(buildQuoteMessage(cart)), "_blank")
    if (handoff) handoff.opener = null
    setAnnounce(handoff ? "WhatsApp opened with your quote ready to send." : "WhatsApp was blocked. Allow pop-ups or copy the quote and contact us directly.")
  }
  const exportPdf = async (mode: "download" | "view") => {
    const successful = await exportQuotePdf(cart, mode)
    setAnnounce(successful
      ? mode === "view" ? "Quote preview opened in a new tab." : "Quote PDF downloaded."
      : mode === "view" ? "Quote preview could not open. Allow pop-ups and try again." : "Quote PDF could not be created. Please try again.")
  }
  const setQty = useCallback((id: string, qty: number) => {
    if (!Number.isFinite(qty)) return
    const nextQty = Math.min(100000, Math.max(0, Math.trunc(qty)))
    if (nextQty < 1) { removeItem(id); return }
    cartRef.current = cartRef.current.map(item => item.id === id ? { ...item, qty: nextQty } : item)
    setCart(cartRef.current)
  }, [removeItem])
  const setServiceQty = (hubId: HubId, sectionTitle: string, name: string, price: string, qty: number) => {
    if (!Number.isFinite(qty)) return
    const nextQty = Math.min(100000, Math.max(0, Math.trunc(qty)))
    const id = `${hubId}-${sectionTitle}-${name}`
    if (cartRef.current.some(item => item.id === id)) {
      setQty(id, nextQty)
    } else if (nextQty > 0) {
      const next = cartWithItem(cartRef.current, hubId, sectionTitle, name, price)
      cartRef.current = next.items.map(item => item.id === id ? { ...item, qty: nextQty } : item)
      setCart(cartRef.current)
      setAnnounce(`${getDisplayName(sectionTitle, name)} added — now ${nextQty} in your quote`)
      announceQuoteItemAdded(hubId)
    }
  }
  const toggleSection = (hubId: HubId, sIdx: number) => setOpenSections(prev => ({ ...prev, [hubId]: prev[hubId] === sIdx ? null : sIdx }))

  // ── Swipe between hubs ──
  const handleBodyTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!openHub || (event.target as HTMLElement).closest("[data-calculator-cart-area], input, textarea, [data-calculator-swipe-block]")) {
      hubSwipeStart.current = null
      return
    }
    const touch = event.touches[0]
    hubSwipeStart.current = { x: touch.clientX, y: touch.clientY }
  }
  const handleBodyTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = hubSwipeStart.current
    hubSwipeStart.current = null
    if (!openHub || !start || (event.target as HTMLElement).closest("[data-calculator-cart-area], input, textarea, [data-calculator-swipe-block]")) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.35) return
    const currentIndex = HUB_ORDER.indexOf(openHub)
    if (currentIndex < 0) return
    const nextIndex = dx < 0 ? (currentIndex + 1) % HUB_ORDER.length : (currentIndex - 1 + HUB_ORDER.length) % HUB_ORDER.length
    setOpenHub(HUB_ORDER[nextIndex])
  }

  // ── Saved quotes ──
  const confirmSaveQuote = () => {
    if (cart.length === 0) return
    const name = saveNameDraft.trim() || `Quote — ${new Date().toLocaleDateString()}`
    setSavedQuotes(prev => [{ id: `q-${Date.now()}`, name, savedAt: Date.now(), items: cart }, ...prev])
    setSaveNameDraft(""); setShowSaveForm(false)
  }
  // Loading a saved quote used to replace the current quote with no way back.
  // Now the current quote goes onto the undo stack first.
  const loadSavedQuote = (q: SavedQuote) => {
    if (cart.length > 0) {
      setUndoStack({ kind: "load", items: cart })
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
      undoTimerRef.current = setTimeout(() => setUndoStack(null), 8000)
    }
    setCart(q.items)
    setShowSavedList(false)
  }
  const deleteSavedQuote = (id: string) => {
    const index = savedQuotes.findIndex(q => q.id === id)
    if (index === -1) return
    const quote = savedQuotes[index]
    setSavedQuotes(prev => prev.filter(q => q.id !== id))
    setUndoStack({ kind: "saved", quote, index })
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = setTimeout(() => setUndoStack(null), 6000)
  }

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">{announce}</span>

      {!embedded && isOpen && (
        <div className="pointer-events-auto fixed inset-0 z-[9993] bg-black/70  transition-opacity duration-200 ease-out motion-reduce:transition-none md:-none" onClick={() => setIsOpen(false)} aria-hidden="true" />
      )}

      {!embedded && cart.length > 0 && (
        <FabTrigger
          visible={fabVisible}
          dimmed={isScrolling}
          miniExpanded={miniExpanded}
          hubsInCart={hubsInCart}
          total={total}
          itemCount={itemCount}
          fabColor={fabColor}
          getAccent={getAccent}
          onOpen={() => setIsOpen(true)}
          onToggleMini={() => setMiniExpanded(v => !v)}
        />
      )}

      {isOpen && (
        <div
          ref={calculatorRef}
          role={embedded ? "region" : "dialog"}
          aria-modal={embedded ? undefined : true}
          aria-label="Quotation Calculator"
          className={cn(
            embedded
              ? "abh-quote-calculator relative flex w-full flex-col"
              : "pointer-events-auto fixed inset-0 left-auto z-[9995] md:inset-auto md:bottom-24 md:right-5 abh-quote-calculator w-full h-full md:w-[min(600px,calc(100vw-2rem))] md:max-w-[calc(100vw-2rem)] md:max-h-[82vh] rounded-none md:rounded-lg flex flex-col overflow-hidden",
            "transform-gpu will-change-transform abh-calc-anim",
            embedded ? "border-0 bg-background shadow-none" : GLASS.panel,
            embedded ? "" : "md:-none"
          )}
        >
          <PanelHeader hasItems={cart.length > 0} titleAccent={titleAccent} embedded={embedded} />

          <div
            className={cn(
              "min-h-0 flex-1 overscroll-contain scroll-smooth [scrollbar-width:thin]",
              embedded ? "flex flex-col gap-4 md:gap-6 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)] lg:items-start" : "overflow-y-auto px-1 md:px-2"
            )}
            style={{ WebkitOverflowScrolling: "touch", touchAction: openHub ? "pan-y" : "auto" }}
            onTouchStart={handleBodyTouchStart}
            onTouchEnd={handleBodyTouchEnd}
          >
            <div
              id={embedded ? "abh-quote-panel" : undefined}
              data-calculator-cart-area
              data-keep-border
              className={embedded ? "order-2 min-w-0 scroll-mt-24 overflow-hidden rounded-lg border border-[var(--line-rule)] bg-card text-card-foreground lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto" : ""}
            >
            <CartSummaryBar
              embedded={embedded}
              isDark={isDark}
              fabColor={fabColor}
              fabTextColor={fabTextColor}
              itemCount={itemCount}
              cart={cart}
              showSaveForm={showSaveForm}
              setShowSaveForm={setShowSaveForm}
              saveNameDraft={saveNameDraft}
              setSaveNameDraft={setSaveNameDraft}
              confirmSaveQuote={confirmSaveQuote}
              clearCart={clearCart}
              undoStack={undoStack}
              undoRemove={undoRemove}
              highlightId={highlightId}
              chipRefs={chipRefs}
              getAccent={getAccent}
              removeItem={removeItem}
              onSetQty={setQty}
              handleClickStep={handleClickStep}
              handlePressStart={handlePressStart}
              handlePressEnd={handlePressEnd}
            />
            <FooterActions
              hasItems={cart.length > 0}
              totalSavings={totalSavings}
              total={total}
              itemCount={cart.length}
              fabColor={fabColor}
              onExportPdf={() => { void exportPdf("download") }}
              onViewQuote={() => { void exportPdf("view") }}
              onSendQuote={sendQuote}
              onClose={() => setIsOpen(false)}
              showClose={!embedded}
              embedded={embedded}
            />
            </div>

            <div className={embedded ? "order-1 min-w-0 space-y-4 md:space-y-6 lg:col-start-1 lg:row-start-1" : ""}>
            <SavedQuotesPanel
              savedQuotes={savedQuotes}
              showSavedList={showSavedList}
              setShowSavedList={setShowSavedList}
              fabColor={fabColor}
              fabTextColor={fabTextColor}
              onLoad={loadSavedQuote}
              onDelete={deleteSavedQuote}
              embedded={embedded}
            />

            <HubBrowser
              embedded={embedded}
              openHub={openHub}
              setOpenHub={setOpenHub}
              openSections={openSections}
              toggleSection={toggleSection}
              getAccent={getAccent}
              getSolid={getSolid}
              hubSubtotal={hubSubtotal}
              sectionSubtotal={sectionSubtotal}
              getItemQty={getItemQty}
              onAddItem={addItem}
              onStepQty={stepQty}
              onSetServiceQty={setServiceQty}
            />
            </div>
          </div>

        </div>
      )}

      {embedded && cart.length > 0 && (
        <MobileQuoteBar
          itemCount={itemCount}
          total={total}
          fabColor={fabColor}
          fabTextColor={fabTextColor}
          targetId="abh-quote-panel"
        />
      )}
    </>
  )
}
