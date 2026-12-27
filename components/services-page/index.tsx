// components/services-page/index.tsx
"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { AnimatePresence } from "framer-motion"
import { CaretLeft, CaretDown } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { HUB_COLORS, HUB_ON_COLOR, HubKey } from "@/lib/brand"
import { HUBS, HubId, sortItemsByPrice } from "@/lib/data"
import { ScrollBounce } from "@/components/scroll-bounce"
import { EditorialScrollCue } from "@/components/editorial-scroll-cue"
import { HubIcon } from "./shared"
import { InlineSearchBar } from "./search-bar"
import { HubModal } from "./hub-modal"
import { ServiceDetailModal } from "./service-detail-modal"
import {
  HUB_ORDER, trackEvent, getTurnaround, SelectedService,
  hubSlugToId, resolveServiceRoute, serviceRouteFor, hubRouteFor,
} from "./lib"
import { itemHasBulk, sectionHasBulk } from "../quote-calculator/lib"
import { AddOnsCard } from "@/components/pricing-page/addons-card"
import { MobileHubCard } from "./mobile-hub-card"
import { DesktopHubGrid } from "./desktop-hub-grid"
import { ClosingTagline, SectionCard, ServiceCard } from "./cards"
import { isDetFrameworkHub, useDetFrameworkHours } from "./det-hours"

// ============================================================
// SERVICES PAGE
// ============================================================
export function ServicesPage({ showServiceDetail = true }: { showServiceDetail?: boolean }) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const { available: detAvailable, checking: detChecking, nextChange: detNextChange } = useDetFrameworkHours()
  const detClosedLabel = detChecking ? "Checking hours…" : `Closed · ${detNextChange}`
  const [isMobileViewport, setIsMobileViewport] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const syncViewport = () => setIsMobileViewport(media.matches)
    syncViewport()
    media.addEventListener("change", syncViewport)
    return () => media.removeEventListener("change", syncViewport)
  }, [])
  const params = useParams<{ slug?: string[] }>()
  const router = useRouter()
  const slug = params?.slug ?? []

  // ── Route-derived state — the URL is the only source of truth ──────
  // No useState for activeHub/selectedService, no manual history
  // bookkeeping. Whatever the URL says IS the state; navigating deeper
  // is router.push, and the physical back button works automatically
  // through real browser history — nothing custom needed for it.
  const routeHubId = slug.length >= 1 ? hubSlugToId(slug[0]) : null
  const routeService = slug.length === 3 ? resolveServiceRoute(slug[0], slug[1], slug[2]) : null

  const activeHub: HubId | null = routeService ? null : routeHubId
  const selectedService: SelectedService | null = routeService
    ? {
        name: routeService.item.name,
        price: routeService.item.price,
        hubId: routeService.hubId,
        sectionTitle: routeService.sectionTitle,
        requirements: routeService.item.requirements,
        desc: routeService.item.description,
        turnaround: getTurnaround(routeService.sectionTitle, routeService.item.name),
        tips: routeService.item.tips ? [...routeService.item.tips] : undefined,
        notice: routeService.item.notice,
      }
    : null

  const [hubOriginSide, setHubOriginSide] = useState<"left" | "right">("right")

  const [desktopActiveHub, setDesktopActiveHub] = useState<HubId | null>(null)
  const [desktopActiveSection, setDesktopActiveSection] = useState<number | null>(null)

  const isModalOpen = !!(activeHub || selectedService)

  const handleSelectService = useCallback((svc: SelectedService) => {
    trackEvent("view_service", {
      hub_id:        svc.hubId,
      service_name:  svc.name,
      section_title: svc.sectionTitle,
    })
    router.push(serviceRouteFor(svc.hubId, svc.sectionTitle, svc.name))
  }, [router])

  const handleOpenHub = (hubId: HubId, originSide: "left" | "right") => {
    if (isDetFrameworkHub(hubId) && !detAvailable) return
    trackEvent("view_hub", { hub_id: hubId, hub_name: HUBS[hubId].title })
    setHubOriginSide(originSide)
    router.push(hubRouteFor(hubId))
  }

  const handleDesktopSelectHub = (hubId: HubId) => {
    if (isDetFrameworkHub(hubId) && !detAvailable) return
    trackEvent("view_hub", { hub_id: hubId, hub_name: HUBS[hubId].title })
    router.push(hubRouteFor(hubId))
  }

  const handleDesktopSwitchHub = (hubId: HubId) => {
    if (isDetFrameworkHub(hubId) && !detAvailable) return
    if (hubId === desktopActiveHub) return
    trackEvent("view_hub", { hub_id: hubId, hub_name: HUBS[hubId].title })
    setDesktopActiveHub(hubId)
    setDesktopActiveSection(null)
  }

  const handleDesktopBackToHubs = () => {
    setDesktopActiveHub(null)
    setDesktopActiveSection(null)
  }

  const handleDesktopSelectSection = (idx: number) => {
    setDesktopActiveSection(idx)
  }

  const handleDesktopSwitchSection = (idx: number) => {
    setDesktopActiveSection(idx)
  }

  const handleDesktopBackToSections = () => {
    setDesktopActiveSection(null)
  }

  // Real effect now. Other parts of the app (e.g. the WhatsApp FAB)
  // dispatch this to jump straight to a service.
  useEffect(() => {
    const handler = (e: Event) => {
      const svc = (e as CustomEvent<SelectedService>).detail
      if (svc) handleSelectService(svc)
    }
    window.addEventListener("abh:selectService", handler)
    return () => window.removeEventListener("abh:selectService", handler)
  }, [handleSelectService])

  // Always push to the exact parent URL — deterministic, no history-depth
  // guessing. The physical back button is unaffected by this and keeps
  // working correctly on its own via real route history.
  const closeService = () => {
    if (!selectedService) return
    router.push(hubRouteFor(selectedService.hubId))
  }
  const closeHub = () => router.push("/services")

  // Real effect now — this is the one that was silently never cleaning
  // up and would have left the page permanently unscrollable.
  useEffect(() => {
    if (!isModalOpen || !isMobileViewport) return
    const scrollY = window.scrollY
    const { style } = document.body
    style.position = "fixed"
    style.top      = `-${scrollY}px`
    style.left     = "0"
    style.right    = "0"
    style.width    = "100%"
    style.overflow = "hidden"
    return () => {
      style.position = ""
      style.top      = ""
      style.left     = ""
      style.right    = ""
      style.width    = ""
      style.overflow = ""
      window.scrollTo(0, scrollY)
    }
  }, [isModalOpen, isMobileViewport])

  const desktopHub = desktopActiveHub ? HUBS[desktopActiveHub] : null
  const desktopHubColors = desktopActiveHub ? HUB_COLORS[desktopActiveHub as HubKey] : null
  const desktopHubAccent = desktopHubColors ? (isDark ? desktopHubColors.accentDark : desktopHubColors.accentLight) : "#000000"
  const desktopActiveSectionData =
    desktopHub && desktopActiveSection !== null ? desktopHub.sections[desktopActiveSection] : null

  return (
    <section className="min-h-screen bg-background transition-colors duration-300 pb-24 overflow-x-hidden">

      <div
        className="abh-layout-container flex flex-col items-center transition-opacity duration-200 md:opacity-100 md:pointer-events-auto"
        style={isMobileViewport ? {
          opacity: isModalOpen ? 0 : 1,
          pointerEvents: isModalOpen ? "none" : "auto",
        } : undefined}
        aria-hidden={isMobileViewport ? isModalOpen : undefined}
      >

        <ScrollBounce className="w-full">
          <div className="abh-editorial-hero abh-editorial-hero--search w-full">
            <h1 className="abh-page-title mb-3">Our Service Hubs</h1>
            <p className="abh-tagline max-w-xl mx-auto">
              Explore our ecosystem. Tap a hub to view all available services and instant pricing.
            </p>
            <div className="abh-divider mx-auto" />
            <div id="abh-inline-search" className="mt-6 w-full max-w-[300px] px-1">
              <InlineSearchBar onSelect={handleSelectService} />
            </div>
            <EditorialScrollCue className="mt-5" />
          </div>
        </ScrollBounce>
          <ScrollBounce delay={0.12} className="abh-frame relative z-0 mb-7">
            <details className="group overflow-hidden rounded-lg border border-border/70 bg-card/70">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-left text-[0.76rem] font-medium uppercase tracking-[0.12em] text-muted-foreground [&::-webkit-details-marker]:hidden">
                  <span title="See optional add-ons and included features">View add-ons and free features</span>
                  <CaretDown size={16} weight="bold" className="shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
<div className="grid min-h-0 grid-rows-[0fr] border-t border-border/70 transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-open:grid-rows-[1fr] group-open:opacity-100 opacity-0">
    <div className="min-h-0 overflow-hidden">
      <div className="p-3 sm:p-4"><AddOnsCard /></div>
    </div>
  </div>
          </details>
        </ScrollBounce>

        {/* MOBILE — all cards landscape, single column */}
        <div className="grid md:hidden grid-cols-1 gap-4 pb-2 w-full">
          {HUB_ORDER.map((hubId, index) => {
            const hub    = HUBS[hubId]
            const colors = HUB_COLORS[hubId as HubKey]
            const accent = isDark ? colors.accentDark : colors.accentLight
            const hubHasBulk = hub.sections.some((s) => sectionHasBulk(hubId, s.title, s.items))
            const hubHasNotice = hub.sections.some((s) => s.items.some((i) => !!i.notice))

            return (
              <ScrollBounce key={hubId} delay={index * 0.06}>
                <MobileHubCard
                  hubId={hubId}
                  hub={hub}
                  accent={accent}
                  hubHasBulk={hubHasBulk}
                  hubHasNotice={hubHasNotice}
                  available={!isDetFrameworkHub(hubId) || detAvailable}
                  closedLabel={detClosedLabel}
                  onClick={() => handleOpenHub(hubId, "right")}
                />
              </ScrollBounce>
            )
          })}
        </div>

        {/* DESKTOP — Level 0: 3 × 2 grid (5 hub cards + hub finder) */}
        {!desktopActiveHub && <DesktopHubGrid onSelectHub={handleDesktopSelectHub} detAvailable={detAvailable} closedLabel={detClosedLabel} />}

        {/* DESKTOP — Level 1 & 2: pills + card grids */}
        {desktopActiveHub && desktopHub && (
          <div className="hidden md:flex flex-col items-center w-full animate-in fade-in duration-200">

            <div role="group" aria-label="Service hubs" className="mb-7 flex w-full max-w-5xl flex-wrap items-center justify-center gap-2 px-2 sm:px-4">
              <button type="button" onClick={handleDesktopBackToHubs} className="group inline-flex min-h-9 items-center gap-1.5 pb-2 text-[0.78rem] font-medium text-muted-foreground transition-colors hover:text-foreground">
                <CaretLeft size={14} weight="bold" aria-hidden="true" />
                All hubs
              </button>
              {HUB_ORDER.map((hubId) => {
                const colors = HUB_COLORS[hubId as HubKey]
                const accent = isDark ? colors.accentDark : colors.accentLight
                const isActiveHub = hubId === desktopActiveHub
                return (
                  <button
                    key={hubId}
                    type="button"
                    disabled={isDetFrameworkHub(hubId) && !detAvailable}
                    aria-pressed={isActiveHub}
                    aria-label={isDetFrameworkHub(hubId) && !detAvailable ? `${HUBS[hubId].title}, ${detClosedLabel}` : HUBS[hubId].title}
                    onClick={() => handleDesktopSwitchHub(hubId)}
                    data-keep-border
                    className={`abh-filter-control shrink-0 ${isDetFrameworkHub(hubId) && !detAvailable ? "cursor-not-allowed opacity-55 grayscale" : ""}`}
                    style={{ ["--abh-filter-accent" as string]: accent }}
                  >
                    <HubIcon id={hubId} size={20} color="currentColor" />
                    {HUBS[hubId].title}
                  </button>
                )
              })}
            </div>

            {desktopActiveSectionData && (
              <div role="group" aria-label="Service sections" className="mb-8 flex w-full max-w-4xl flex-wrap items-center justify-center gap-2 px-2 sm:px-4">
                <button type="button" onClick={handleDesktopBackToSections} className="inline-flex min-h-9 items-center gap-1.5 pb-2 text-[0.75rem] font-medium text-muted-foreground transition-colors hover:text-foreground">
                  <CaretLeft size={14} weight="bold" aria-hidden="true" />
                  All sections
                </button>
                {desktopHub.sections.map((section, sIdx) => {
                  const selected = sIdx === desktopActiveSection
                  return (
                    <button key={section.title} type="button" aria-pressed={selected} onClick={() => handleDesktopSwitchSection(sIdx)} data-keep-border className="abh-filter-control shrink-0" style={{ ["--abh-filter-accent" as string]: desktopHubAccent }}>
                      {section.title}
                    </button>
                  )
                })}
              </div>
            )}

            {!desktopActiveSectionData && (
              <div className="abh-layout-container__inner abh-layout-grid abh-layout-grid--3 mb-2">
                {desktopHub.sections.map((section, sIdx) => (
                  <SectionCard
                    key={sIdx}
                    section={section}
                    accent={desktopHubAccent}
                    onClick={() => handleDesktopSelectSection(sIdx)}
                  />
                ))}
              </div>
            )}

            {desktopActiveSectionData && (
              <div className="abh-layout-container__inner">
                {desktopActiveSectionData.desc && (
                  <p className="text-center text-[0.9rem] text-muted-foreground mb-5 max-w-xl mx-auto">
                    {desktopActiveSectionData.desc}
                  </p>
                )}
                <div className="abh-layout-grid abh-layout-grid--3">
                  {sortItemsByPrice(desktopActiveSectionData.items).map((item) => (
                    <ServiceCard
                      key={item.name}
                      item={item}
                      accent={desktopHubAccent}
                      hasBulk={itemHasBulk(desktopActiveHub, desktopActiveSectionData.title, item.name)}
                      onAccent={HUB_ON_COLOR[desktopActiveHub]}
                      onClick={() =>
                        handleSelectService({
                          name: item.name,
                          price: item.price,
                          hubId: desktopActiveHub,
                          sectionTitle: desktopActiveSectionData.title,
                          requirements: item.requirements,
                          desc: item.description,
                          turnaround: getTurnaround(desktopActiveSectionData.title, item.name),
                          tips: item.tips ? [...item.tips] : undefined,
                          notice: item.notice,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <ScrollBounce className="w-full mt-14 md:mt-20">
          <ClosingTagline />
        </ScrollBounce>
      </div>

      <AnimatePresence>
        {activeHub && (
          <HubModal
            key="hub-modal"
            hubId={activeHub}
            originSide={hubOriginSide}
            onClose={closeHub}
            onSelectService={handleSelectService}
            onSwitchHub={(id) => handleOpenHub(id, "right")}
          />
        )}
{showServiceDetail && selectedService && (
            <ServiceDetailModal key={selectedService.name} svc={selectedService} onClose={closeService} />
          )}
      </AnimatePresence>

    </section>
  )
                        }
