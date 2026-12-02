// components/services-page/hub-route-page.tsx
import Link from "next/link"
import { EditorialScrollCue } from "@/components/editorial-scroll-cue"
import { ArrowLeft, ArrowUpRight, CaretDown } from "@phosphor-icons/react/dist/ssr"
import { HUB_COLORS, HUB_ON_COLOR, HubKey } from "@/lib/brand"
import { itemHasBulk, sectionHasBulk } from "@/components/quote-calculator/lib"
import { HUBS, HubId, sortItemsByPrice } from "@/lib/data"
import { HubIcon } from "./shared"
import { HUB_ORDER, hubRouteFor, serviceRouteFor } from "./lib"

// ── Hub route page ─────────────────────────────────────────────────────────
export function ServiceHubRoutePage({ hubId }: { hubId: HubId }) {
  const hub = HUBS[hubId]
  const accent = HUB_COLORS[hubId as HubKey].accentLight
  // AUDIT FIX: this is a server component, so it can't read the theme. Expose
  // both accents as CSS vars and let `dark:` classes pick the right one.
  const accentVars = {
    ["--accent-l" as string]: HUB_COLORS[hubId as HubKey].accentLight,
    ["--accent-d" as string]: HUB_COLORS[hubId as HubKey].accentDark,
  }

  return (
    <main id="main-content" data-hub={hubId} style={accentVars} className="min-h-screen bg-background pb-24">
      {/* ── Hero ── */}
      <header className="abh-editorial-hero">
        <div className="mb-8 flex justify-center">
          <Link href="/services" aria-label="Back to all service hubs" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to hubs
          </Link>
        </div>
        <span className="mb-5 inline-flex items-center text-[var(--accent-l)] dark:text-[var(--accent-d)]" title={`${hub.title} icon`} aria-label={hub.title}>
          <HubIcon id={hubId} size={34} color="currentColor" weight="fill" />
        </span>
        <h1 className="abh-page-title mb-5">{hub.title}</h1>
        <p className="abh-tagline max-w-2xl text-base md:text-lg">{hub.desc}</p>
        <div className="abh-divider" />
        <EditorialScrollCue />
      </header>

      <div className="mx-auto flex max-w-[1248px] flex-col gap-14 px-4 md:px-8">
        <p className="text-center text-sm text-muted-foreground">{hub.sections.length} service categories · {hub.turnaround}</p>

        {/* ── Sections ── */}
        {hub.sections.map((section, sectionIndex) => {
          const hasSectionBulk = sectionHasBulk(hubId, section.title, section.items)
          return (
            <details key={section.title} open={sectionIndex === 0} data-hover-border className="group overflow-hidden rounded-[14px] border border-border/60 bg-card/40 transition-colors">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-card/70 group-open:hover:bg-transparent [&::-webkit-details-marker]:hidden md:px-6">
                <span className="min-w-0">
                  <span id={`section-${sectionIndex}`} className="inline-flex flex-wrap items-center gap-2 font-heading text-2xl font-medium tracking-tight text-foreground md:text-3xl">
                    {section.title}
                    {hasSectionBulk && <span className="inline-flex h-[19px] shrink-0 items-center rounded-[16px] px-2 text-[0.58rem] font-semibold uppercase tracking-wide" style={{ backgroundColor: accent, color: HUB_ON_COLOR[hubId] }}>Bulk deals</span>}
                  </span>
                  {section.desc && <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-muted-foreground">{section.desc}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-sm text-muted-foreground">
                  <span className="hidden sm:inline group-open:hidden">{section.items.length} services</span>
                  <CaretDown size={18} className="transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </span>
              </summary>

              <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-open:grid-rows-[1fr] group-open:opacity-100">
                <div className="min-h-0 overflow-hidden">
                  <ul className="grid gap-4 border-t border-border/60 p-4 md:grid-cols-2 md:p-5 lg:grid-cols-3">
                    {sortItemsByPrice(section.items).map((item, itemIndex) => (
                      <li key={item.name}>
                        <Link
                          href={serviceRouteFor(hubId, section.title, item.name)}
                          data-hover-border
                          className="abh-service-card group flex h-full min-h-48 flex-col rounded-[14px] border border-border/50 bg-card/60 p-5 transition-[background-color,border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--hub-accent)] hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <div className="mb-6 flex items-start justify-between gap-4">
                            <span className="abh-service-index text-xs font-semibold uppercase tracking-[0.14em]">{String(itemIndex + 1).padStart(2, "0")}</span>
                            <span className="text-base font-medium text-[var(--accent-l)] dark:text-[var(--accent-d)]">{item.price}</span>
                          </div>
                          <h3 className="flex flex-wrap items-center gap-2 font-heading text-xl font-medium leading-snug tracking-tight text-foreground md:text-2xl">
                            {item.name}
                            {itemHasBulk(hubId, section.title, item.name) && (
                              <span className="inline-flex h-[19px] shrink-0 items-center rounded-[16px] px-2 text-[0.58rem] font-semibold uppercase tracking-wide" style={{ backgroundColor: accent, color: HUB_ON_COLOR[hubId] }}>Bulk</span>
                            )}
                          </h3>
                          <p className="mt-3 flex-1 text-base leading-relaxed text-muted-foreground">{item.description || "View service details and what to bring."}</p>
                          <span className="mt-5 inline-flex items-center gap-2 text-base font-medium text-foreground transition-colors duration-150 group-hover:text-[var(--hub-accent)]">
                            <span className="abh-card-link">View service</span>
                            <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          )
        })}

        {/* ── Other hubs ── */}
        <section className="mt-16 border-t border-border/60 pt-10" aria-labelledby="other-hubs-title">
          <p className="abh-eyebrow mb-3">Keep exploring</p>
          <h2 id="other-hubs-title" className="font-heading text-2xl font-medium tracking-tight text-foreground md:text-3xl">Other service hubs</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {HUB_ORDER.filter((otherHubId) => otherHubId !== hubId).map((otherHubId) => {
              const otherHub = HUBS[otherHubId]
              return (
                <Link
                  key={otherHubId}
                  href={hubRouteFor(otherHubId)}
                  className="group inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  style={{ color: HUB_COLORS[otherHubId as HubKey].primary }}
                >
                  <span className="text-current" aria-hidden="true"><HubIcon id={otherHubId} size={18} weight="regular" /></span>
                  {otherHub.title}
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
                            } 
