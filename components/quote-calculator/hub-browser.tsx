// components/quote-calculator/hub-browser.tsx
"use client"

/* ============================================================
   HUB BROWSER — hub picker + the services list.
   Layout rules used here:
   - hubs sit in ONE card, 5 equal columns on phone, icon + name
   - the open hub is a stack of section cards (gap-3)
   - items inside a section are rows split by a soft divider
   - every bordered box carries data-keep-border (see flat-ui.css)
   ============================================================ */

import { CaretDown, CheckCircle, Minus, Plus, ShoppingBagOpen } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { HUBS, HubId, sortItemsByPrice } from "@/lib/data"
import { HUB_ON_COLOR } from "@/lib/brand"
import { HubFilterIcon } from "@/components/hub-filter-icon"
import { BulkTag, CARD_BOX, CARD_DIVIDER, LABEL } from "./shared"
import {
  HUB_ORDER, BULK_TIERS, isScanItem, hubHasBulk, sectionHasBulk,
  getDisplayName, getEffectiveRate, parsePrice,
} from "./lib"

interface Subtotal { total: number; savings: number; count: number }

interface HubBrowserProps {
  embedded?: boolean
  openHub: HubId | null
  setOpenHub: (h: HubId | null) => void
  openSections: Record<HubId, number | null>
  toggleSection: (hubId: HubId, sIdx: number) => void
  getAccent: (id: HubId) => string
  getSolid: (id: HubId) => string
  hubSubtotal: (hubId: HubId) => Subtotal | null
  sectionSubtotal: (hubId: HubId, sectionTitle: string) => Subtotal | null
  getItemQty: (itemId: string) => number
  onAddItem: (hubId: HubId, sectionTitle: string, name: string, price: string) => void
  onStepQty: (id: string, delta: number) => void
  onSetServiceQty: (hubId: HubId, sectionTitle: string, name: string, price: string, qty: number) => void
}

function CountBadge({
  count, solidAccent, onSolid, label,
}: { count: number; solidAccent: string; onSolid: string; label: string }) {
  return (
    <span
      className="abh-badge-circle absolute right-1 top-1 h-[22px] w-[22px] border border-white text-[0.66rem] font-medium leading-none dark:border-border/70"
      style={{ backgroundColor: solidAccent, color: onSolid }}
      aria-label={label}
    >
      {count}
    </span>
  )
}

export function HubBrowser({
  embedded = false, openHub, setOpenHub, openSections, toggleSection,
  getAccent, getSolid, hubSubtotal, sectionSubtotal, getItemQty, onAddItem, onStepQty, onSetServiceQty,
}: HubBrowserProps) {
  const activeHub = openHub ? HUBS[openHub] : null
  const visibleSections = activeHub?.sections ?? []

  return (
    <div
      data-keep-border
      className={cn(
        "min-w-0 space-y-4 p-4 md:p-5",
        embedded && "rounded-lg border border-[var(--line-rule)] bg-card text-card-foreground"
      )}
    >
      <p className={LABEL}>Services</p>

      <div className={cn(embedded ? "space-y-4 md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:items-start md:gap-5 md:space-y-0" : "space-y-4")}>
        {/* ── Hub picker: one card, five equal tiles ── */}
        <div data-keep-border role="group" aria-label="Hubs" className={cn(CARD_BOX, "p-2")}>
          <div className={cn("grid grid-cols-5 gap-1", embedded && "md:grid-cols-1 md:gap-1.5")}>
            {HUB_ORDER.map(hubId => {
              const hub = HUBS[hubId]
              const accent = getAccent(hubId)
              const solidAccent = getSolid(hubId)
              const onSolid = HUB_ON_COLOR[hubId]
              const isSelected = openHub === hubId
              const hubSub = hubSubtotal(hubId)
              const hubBulk = hubHasBulk(hubId)
              const shortName = hub.title.replace(" Hub", "")

              return (
                <div
                  key={hubId}
                  className={cn(
                    "relative rounded-lg transition-colors duration-150",
                    isSelected ? "bg-[color-mix(in_srgb,var(--hub-accent)_12%,transparent)]" : "hover:bg-muted/60"
                  )}
                  style={{ ["--hub-accent" as unknown as string]: accent }}
                >
                  <button
                    onClick={() => setOpenHub(isSelected ? null : hubId)}
                    aria-pressed={isSelected}
                    className={cn(
                      "group flex min-h-[4.5rem] w-full min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-center",
                      embedded && "md:min-h-14 md:flex-row md:justify-start md:gap-2 md:px-3 md:text-left"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center transition-colors duration-150",
                        !isSelected && "text-muted-foreground group-hover:[color:var(--hub-accent)]"
                      )}
                      style={isSelected ? { color: solidAccent } : undefined}
                    >
                      <HubFilterIcon id={hubId} size={36} weight="regular" color="currentColor" />
                    </span>
                    <span className="flex min-w-0 max-w-full flex-col items-center md:items-start">
                      <span
                        className={cn(
                          "block max-w-full truncate text-[0.7rem] font-semibold leading-tight",
                          embedded && "md:text-sm",
                          !isSelected && "text-foreground",
                          isSelected && hubId === "print" && "text-[#195F91] dark:text-[var(--hub-print-primary)]"
                        )}
                        style={isSelected && hubId !== "print" ? { color: solidAccent } : undefined}
                      >
                        {shortName}
                      </span>
                      {hubBulk && <BulkTag className="mt-1 hidden md:inline-flex" />}
                    </span>
                  </button>
                  {hubSub && (
                    <CountBadge
                      count={hubSub.count}
                      solidAccent={solidAccent}
                      onSolid={onSolid}
                      label={`${hubSub.count} item${hubSub.count === 1 ? "" : "s"} from ${hub.title}`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Open hub ── */}
        <div className="min-w-0">
          {activeHub && openHub ? (
            <div id={`hub-panel-${openHub}`} className="space-y-3">
              <div className="flex items-center justify-between gap-3 px-1">
                <h2 className="text-base font-semibold" style={{ color: getAccent(openHub) }}>{activeHub.title}</h2>
                <button
                  onClick={() => setOpenHub(null)}
                  aria-label="Collapse hub"
                  className="abh-press flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <CaretDown size={16} className="rotate-180" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[min(62vh,560px)] space-y-3 overflow-y-auto overscroll-contain [scrollbar-width:thin]" data-calculator-hub-scroll>
                {visibleSections.map((section) => {
                  const sIdx = activeHub.sections.indexOf(section)
                  const hubId = openHub
                  const accent = getAccent(hubId)
                  const solidAccent = getSolid(hubId)
                  const onSolid = HUB_ON_COLOR[hubId]
                  const isSectionOpen = openSections[hubId] === sIdx
                  const secSub = sectionSubtotal(hubId, section.title)
                  const sectionBulk = sectionHasBulk(hubId, section.title, section.items)
                  const sectionPanelId = `section-panel-${hubId}-${sIdx}`
                  return (
                    <div
                      key={sIdx}
                      data-keep-border
                      className={cn(CARD_BOX, "overflow-hidden")}
                      style={{ ["--hub-accent" as unknown as string]: accent }}
                    >
                      <button
                        data-calculator-section-card
                        onClick={() => toggleSection(hubId, sIdx)}
                        aria-expanded={isSectionOpen}
                        aria-controls={sectionPanelId}
                        className="group flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted/50"
                      >
                        <span className="flex min-w-0 flex-wrap items-center gap-2">
                          <span
                            className={cn("text-sm font-semibold transition-colors duration-200", !isSectionOpen && "text-foreground")}
                            style={isSectionOpen ? { color: solidAccent } : undefined}
                          >
                            {section.title}
                          </span>
                          {sectionBulk && <BulkTag />}
                          {!isSectionOpen && secSub && (
                            <span
                              className="abh-badge-circle h-6 w-6 gap-0.5 bg-secondary text-[0.6rem] font-medium text-muted-foreground"
                              aria-label={`${secSub.count} item${secSub.count === 1 ? "" : "s"} in cart from ${section.title}`}
                            >
                              <ShoppingBagOpen size={10} weight="fill" aria-hidden="true" />
                              {secSub.count}
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          {isSectionOpen && <CheckCircle size={16} weight="fill" style={{ color: solidAccent }} aria-label="Selected section" />}
                          <CaretDown
                            size={14}
                            className={cn("shrink-0 text-muted-foreground transition-transform duration-200", isSectionOpen && "rotate-180")}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      <div
                        id={sectionPanelId}
                        role="region"
                        aria-hidden={!isSectionOpen}
                        inert={!isSectionOpen}
                        className={cn(
                          "grid min-h-0 transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isSectionOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <div data-calculator-item-area style={{ touchAction: "pan-y" }}>
                            {sortItemsByPrice(section.items).map((item, iIdx) => {
                              const itemId = `${hubId}-${section.title}-${item.name}`
                              const hasBulk = !!BULK_TIERS[itemId] || isScanItem(item.name)
                              const itemQty = getItemQty(itemId)
                              const { amount: baseAmount, unit: priceUnit } = parsePrice(item.price)
                              const effRate = itemQty > 0 && baseAmount > 0 ? getEffectiveRate(itemId, item.name, itemQty, baseAmount) : baseAmount
                              const discounted = itemQty > 0 && baseAmount > 0 && effRate < baseAmount
                              return (
                                <div
                                  key={iIdx}
                                  data-keep-border
                                  className={cn("flex items-center gap-3 px-4 py-3", CARD_DIVIDER)}
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className={cn("break-words text-sm text-foreground", itemQty > 0 ? "font-semibold" : "font-medium")}>
                                      <span className="inline-flex flex-wrap items-center gap-1.5">
                                        {itemQty > 0 && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />}
                                        {getDisplayName(section.title, item.name)}
                                        {hasBulk && <BulkTag />}
                                      </span>
                                      {hasBulk && <span className="sr-only"> — bulk pricing available</span>}
                                    </p>
                                    <p className="mt-0.5 text-xs font-medium tabular-nums text-muted-foreground" style={itemQty > 0 ? { color: accent } : undefined}>
                                      {discounted ? (
                                        <>
                                          <span className="mr-1.5 line-through opacity-70">{item.price}</span>
                                          <span>R{effRate}{priceUnit ? `/${priceUnit}` : ""}</span>
                                          <span className="sr-only"> bulk rate applied</span>
                                        </>
                                      ) : item.price}
                                    </p>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-secondary/70 p-0.5" data-calculator-swipe-block>
                                    <button
                                      onClick={() => onStepQty(itemId, -1)}
                                      disabled={itemQty < 1}
                                      aria-label={`Decrease quantity for ${item.name}`}
                                      className="abh-press flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:opacity-35"
                                    ><Minus size={14} weight="bold" aria-hidden="true" /></button>
                                    <input
                                      aria-label={`Quantity for ${item.name}`}
                                      inputMode="numeric"
                                      type="number"
                                      min={0}
                                      max={100000}
                                      step={1}
                                      value={itemQty}
                                      onChange={(event) => onSetServiceQty(hubId, section.title, item.name, item.price, Number(event.target.value))}
                                      className="h-10 w-11 min-w-11 bg-transparent p-0 text-center text-sm font-semibold outline-none"
                                    />
                                    <button
                                      onClick={() => onAddItem(hubId, section.title, item.name, item.price)}
                                      aria-label={`Increase quantity for ${item.name}`}
                                      style={{ ["--hub-accent" as unknown as string]: solidAccent, ["--hub-on-accent" as unknown as string]: onSolid }}
                                      className="abh-press flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[var(--hub-accent)] hover:text-[var(--hub-on-accent)]"
                                    ><Plus size={14} weight="bold" aria-hidden="true" /></button>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : embedded ? (
            <div data-keep-border className={cn(CARD_BOX, "p-4")}>
              <p className="text-sm text-muted-foreground">Pick a hub to see its services.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
