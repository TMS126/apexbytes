// components/pricing-page/index.tsx
'use client'

import { EditorialScrollCue } from "@/components/editorial-scroll-cue"
import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useMounted } from '@/hooks/use-mounted'
import { useTheme } from 'next-themes'
import { WhatsappLogo } from '@phosphor-icons/react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ScrollBounce } from '@/components/scroll-bounce'
import { HUBS, type HubId } from '@/lib/data'
import { BRAND, BIZ, waLink } from '@/lib/brand'
import { itemHasBulk, hubHasBulk } from '@/components/quote-calculator/lib'
import { PricingSearchInput, PricingSearchResults } from './search-bar'
import { HubAccordionCard, HubCompactCard, HubExpandedPanel } from './hub-card'
import { PdfPillButton } from './shared'
import { HUB_ORDER, dispatchAddToQuote, dispatchRemoveFromQuote, searchHubs } from './lib'
import { CtaBar } from '@/components/strip-section'
import { PageNoticeBell } from '@/components/page-notice-bell'
import { HubFilterCircles } from '@/components/gallery-page'
import { AddOnsCard } from './addons-card'

const PRICING_CATALOG_PDF = '/ApexBytesHub-Pricing-Catalog.pdf'
const PRICING_HUB_PDFS: Record<HubId, string> = {
  print: '/ApexBytesHub-Pricing-Print.pdf',
  doc: '/ApexBytesHub-Pricing-Document.pdf',
  design: '/ApexBytesHub-Pricing-Design.pdf',
  eservice: '/ApexBytesHub-Pricing-E-Service.pdf',
  tech: '/ApexBytesHub-Pricing-Tech.pdf',
}

export default function PricingPage({ nonce }: { nonce?: string }) {
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted && resolvedTheme === 'dark'

  // Mobile accordion state
  const [openHubs, setOpenHubs] = useState<Set<HubId>>(new Set())
  const [openedHubs, setOpenedHubs] = useState<Set<HubId>>(new Set())
  // Desktop selected hub state

  const [selectedHub, setSelectedHub] = useState<HubId | null>(null)
  const [hoveredHub, setHoveredHub] = useState<HubId | null>(null)
  const displayedHub = selectedHub
  const [query, setQuery] = useState('')
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const hubRefs = useRef<Partial<Record<HubId, HTMLDivElement | null>>>({})
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (addedTimerRef.current) clearTimeout(addedTimerRef.current) }, [])

  const accent = isDark ? BRAND.lightBlue : BRAND.blue

  // ── Mobile accordion ────────────────────────────────────────────────────────

  const toggleHub = useCallback((id: HubId) => {
    setOpenedHubs(prev => prev.has(id) ? prev : new Set(prev).add(id))
    setOpenHubs(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const jumpToHub = useCallback((hubId: HubId) => {
    const wasOpen = openHubs.has(hubId)
    setOpenedHubs(prev => prev.has(hubId) ? prev : new Set(prev).add(hubId))
    setOpenHubs(prev => {
      const next = new Set(prev)
      if (wasOpen) next.delete(hubId)
      else next.add(hubId)
      return next
    })
    if (!wasOpen) {
      requestAnimationFrame(() =>
        hubRefs.current[hubId]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      )
    }
  }, [openHubs])

  const allOpen = openHubs.size === HUB_ORDER.length
  const toggleAll = useCallback(() => {
    if (allOpen) {
      setOpenHubs(new Set())
      return
    }
    setOpenHubs(new Set(HUB_ORDER))
    setOpenedHubs(new Set(HUB_ORDER))
  }, [allOpen])

  // ── Desktop hub selection ───────────────────────────────────────────────────

  const selectHub = useCallback((hubId: HubId) => {
    setSelectedHub(hubId)
  }, [])

  // ── Quote actions ───────────────────────────────────────────────────────────

  const handleAdd = useCallback((hubId: HubId, section: string, name: string, price: string) => {
    dispatchAddToQuote(hubId, section, name, price)
    const key = `${hubId}-${section}-${name}`
    setJustAdded(key)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    addedTimerRef.current = setTimeout(() => setJustAdded(null), 900)
  }, [])

  const handleRemove = useCallback((hubId: HubId, section: string, name: string, price: string) => {
    dispatchRemoveFromQuote(hubId, section, name, price)
  }, [])

  // ── Downloads ───────────────────────────────────────────────────────────────

  const handleDownload = useCallback(() => {
    const link = document.createElement('a')
    link.href = PRICING_CATALOG_PDF
    link.download = PRICING_CATALOG_PDF.slice(1)
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    window.setTimeout(() => link.remove(), 1000)
  }, [])

  const handleHubDownload = useCallback((hubId: HubId) => {
    const link = document.createElement('a')
    link.href = PRICING_HUB_PDFS[hubId]
    link.download = PRICING_HUB_PDFS[hubId].slice(1)
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    window.setTimeout(() => link.remove(), 1000)
  }, [])

  // ── Search ──────────────────────────────────────────────────────────────────

  const results = useMemo(
    () => (query.trim() ? searchHubs(query, () => accent) : null),
    [query, accent]
  )

  const noResultsWaLink = waLink(
    `Hi ${BIZ.name}! I couldn't find "${query}" on your pricing page — is this something you offer?`
  )

  // ── Mobile accordion card renderer ──────────────────────────────────────────

  const renderAccordionCard = (hubId: HubId) => {
    const idx = HUB_ORDER.indexOf(hubId)
    return (
      <ScrollBounce key={hubId} delay={idx * 0.06}>
        <HubAccordionCard
          hubId={hubId}
          accent={accent}
          isDark={isDark}
          isOpen={openHubs.has(hubId)}
          hasOpened={openedHubs.has(hubId)}
          onToggle={() => toggleHub(hubId)}
          justAdded={justAdded}
          onAdd={(section, name, price) => handleAdd(hubId, section, name, price)}
          onRemove={(section, name, price) => handleRemove(hubId, section, name, price)}
          onDownload={() => handleHubDownload(hubId)}
          hasBulk={(section, name) => itemHasBulk(hubId, section, name)}
          hubHasBulk={hubHasBulk(hubId)}
          cardRef={(el) => { hubRefs.current[hubId] = el }}
        />
      </ScrollBounce>
    )
  }

  return (
    <>
      <style nonce={nonce}>{`[data-widget="whatsapp-fab"] { display: none !important; }`}</style>

      <div className="abh-pricing-page min-h-screen bg-background flex flex-col" data-service-category="Pricing enquiry">
        <Navbar />
        <PageNoticeBell page="pricing" />

        <main id="main-content" className="flex-1">

          {/* ── Page header ── */}
          <section className="abh-editorial-hero">
            <div className="abh-layout-container">
              <ScrollBounce>
                <h1 className="abh-page-title mb-3">Pricing</h1>
              </ScrollBounce>
              <p className="abh-tagline max-w-xl mx-auto text-center">
                See listed prices for standard services. For custom design, device diagnosis, or unusual print specifications, we confirm the scope and quote before work begins.
              </p>
              <div className="abh-divider" />
              <EditorialScrollCue />
            </div>
          </section>

          <div className="abh-layout-container pb-16 space-y-8">

            {/* ── Sticky search bar ── */}
            <ScrollBounce delay={0.1}>
              <div className="no-print sticky top-[calc(var(--nav-h,74px)+4rem)] sm:top-[calc(var(--nav-h,74px)+0.5rem)] z-10 bg-background abh-frame">
                <PricingSearchInput query={query} setQuery={setQuery} />
              </div>
            </ScrollBounce>

            {/* ── Mobile-only: hub nav pills + expand all ── */}
            {results === null && (
              <div className="lg:hidden space-y-4">
                <ScrollBounce delay={0.12}>
                  <div className="no-print">
                    <HubFilterCircles
                      activeFilter={displayedHub ?? "all"}
                      onSelect={(id) => id !== "all" && jumpToHub(id)}
                      getAccent={(id) => isDark ? HUBS[id].tagStyleDark.color : HUBS[id].tagStyle.color}
                      isDark={isDark}
                    />
                  </div>
                </ScrollBounce>
                <ScrollBounce delay={0.16}>
                  <div className="no-print flex justify-center">
                    <button
                      onClick={toggleAll}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-border/70 dark:border-border/70 text-muted-foreground dark:text-muted-foreground bg-white dark:bg-card transition-colors duration-200 active:scale-95"
                    >
                      {allOpen ? 'Collapse all' : 'Expand all'}
                    </button>
                  </div>
                </ScrollBounce>
              </div>
            )}

            {/* ── Content — search results or hub layout ── */}
            {results !== null ? (
              results.length === 0 ? (
                <ScrollBounce>
                  <div className="text-center py-12">
                    <p className="abh-body mb-4">
                      No results for{' '}
                      <span className="font-medium text-muted-foreground dark:text-muted-foreground">
                        &quot;{query}&quot;
                      </span>
                    </p>
                    <a
                      href={noResultsWaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="abh-wa-btn inline-flex px-4 py-2.5 text-xs"
                    >
                      <WhatsappLogo size={14} weight="fill" aria-hidden="true" />
                      Can&apos;t find it? Ask us on WhatsApp
                    </a>
                  </div>
                </ScrollBounce>
              ) : (
                <ScrollBounce>
                  <PricingSearchResults
                    results={results}
                    justAdded={justAdded}
                    onAdd={handleAdd}
                  />
                </ScrollBounce>
              )
            ) : (
              <>
                {/* ── Mobile: stacked accordion ── */}
                <div className="lg:hidden space-y-4">
                  {HUB_ORDER.map(hubId => renderAccordionCard(hubId))}
                </div>

                {/* ── Desktop: 5-card selector row + two-card expanded panel ── */}
                <div
                  className="abh-pricing-selector hidden md:block"
                  onMouseLeave={() => setHoveredHub(null)}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHoveredHub(null)
                  }}
                >

                  {/* Selector row */}
                  <ScrollBounce delay={0.06}>
                    <div className="abh-card grid grid-cols-5 overflow-hidden">
                      {HUB_ORDER.map((hubId, idx) => (
                        <div key={hubId} data-keep-border className="border-l border-[var(--line-rule)] first:border-l-0">
                          <ScrollBounce className="h-full" delay={idx * 0.05}>
                            <HubCompactCard
                              hubId={hubId}
                              isDark={isDark}
                              isSelected={selectedHub === hubId}
                              isHovered={hoveredHub === hubId}
                              hubHasBulk={hubHasBulk(hubId)}
                              onSelect={() => selectHub(hubId)}
                              onHover={() => setHoveredHub(hubId)}
                            />
                          </ScrollBounce>
                        </div>
                      ))}
                    </div>
                  </ScrollBounce>

                  {/* Expanded panel — two cards fused below selector */}
                  {displayedHub && (
                    <HubExpandedPanel
                      hubId={displayedHub}
                      accent={accent}
                      isDark={isDark}
                      justAdded={justAdded}
                      onAdd={(section, name, price) =>
                        handleAdd(displayedHub, section, name, price)
                      }
                      onDownload={() => handleHubDownload(displayedHub)}
                      hasBulk={(section, name) => itemHasBulk(displayedHub, section, name)}
                    />
                  )}

                  {/* Hint when no hub is selected */}
                  {!displayedHub && (
                    <p className="text-center text-sm text-muted-foreground py-4 mt-4">
                      Click a hub above to view its services and pricing.
                    </p>
                  )}
                </div>
              </>
            )}

          {/* ── Download full catalog ── */}
          <ScrollBounce delay={0.24}>
              <div className="no-print flex justify-center pt-2">
                <PdfPillButton
                  label="Download All-Hubs Pricing Catalog"
                  onClick={handleDownload}
                  size="lg"
                  color={accent}
                />
              </div>
            </ScrollBounce>

            {/* Add-ons come after the complete hub pricing catalogue. */}
            <ScrollBounce delay={0.08}>
              <AddOnsCard />
            </ScrollBounce>
          </div>

          <CtaBar
            title="Not Sure What It'll Cost?"
            description="Send us your job and we'll quote it exactly — no guesswork, no hidden fees."
            buttonText="Get a quote"
            buttonHref={waLink(
              `Hi ${BIZ.name}! I'd like a quote for a job — can you help me work out the price?`
            )}
          />

        </main>

        <Footer />
      </div>
    </>
  )
      }
 
