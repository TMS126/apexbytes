// components/services-page/hub-route-page.tsx
import Link from "next/link"
import { EditorialScrollCue } from "@/components/editorial-scroll-cue"
import { ArrowLeft, ArrowUpRight, CaretDown } from "@phosphor-icons/react/dist/ssr"
import { HUB_COLORS, HubKey } from "@/lib/brand"
import { itemHasBulk, sectionHasBulk } from "@/components/quote-calculator/lib"
import { HUBS, HubId, sortItemsByPrice } from "@/lib/data"
import { HubIcon } from "./shared"
import { HUB_ORDER, hubRouteFor, serviceRouteFor } from "./lib"

// ── Hub route page ─────────────────────────────────────────────────────────
export function ServiceHubRoutePage({ hubId }: { hubId: HubId }) {
  const hub = HUBS[hubId]
  // AUDIT FIX: this is a server component, so it can't read the theme. Expose
  // both accents as CSS vars and let `dark:` classes pick the right one.
  const accentVars = {
    ["--accent-l" as string]: HUB_COLORS[hubId as HubKey].accentLight,
    ["--accent-d" as string]: HUB_COLORS[hubId as HubKey].accentDark,
  }

  return (
    <div data-hub={hubId} data-service-category={hub.title} style={accentVars} className="min-h-screen bg-background pb-24">
      {/* ── Hero ── */}
      <header className="abh-editorial-hero">
        <div className="mb-8 flex justify-center">
          <Link href="/services" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to hubs
          </Link>
        </div>
        <span className="mb-5 inline-flex items-center text-[var(--accent-l)] dark:text-[var(--accent-d)]" aria-hidden="true">
          <HubIcon id={hubId} size={34} color="currentColor" weight="fill" />
        </span>
        <h1 className="abh-page-title mb-5">{hub.title}</h1>
        <p className="abh-tagline max-w-2xl text-base md:text-lg">{hub.desc}</p>
        <div className="abh-divider" />
        <EditorialScrollCue />
      </header>

      <div className="abh-layout-container flex flex-col gap-14">
        <p className="text-center text-base text-muted-foreground">{hub.sections.length} service categories · {hub.turnaround}</p>
        {hubId === "eservice" && (
          <aside className="abh-bordered-card mx-auto max-w-3xl px-5 py-4 text-base leading-relaxed text-muted-foreground" aria-label="Keep your e-service account secure">
            Keep your account secure: do not send passwords or one-time codes over WhatsApp or email. Stay present and enter them yourself when an official portal asks for them.
          </aside>
        )}

        {/* ── Sections ── */}
        {hub.sections.map((section, sectionIndex) => {
          const hasSectionBulk = sectionHasBulk(hubId, section.title, section.items)
          return (
            <details key={section.title} open={sectionIndex === 0} data-hover-border className="abh-bordered-card group overflow-hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-card/70 group-open:hover:bg-transparent [&::-webkit-details-marker]:hidden md:px-6">
                <span className="min-w-0">
                  <span id={`section-${sectionIndex}`} role="heading" aria-level={2} className="inline-flex flex-wrap items-center gap-2 font-heading text-2xl font-medium tracking-tight text-foreground md:text-3xl">
                    {section.title}
                    {hasSectionBulk && <span className="abh-bulk-label inline-flex h-[19px] shrink-0 items-center rounded-lg px-2 text-[0.58rem] font-semibold uppercase tracking-wide">Bulk deals</span>}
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
                          className="abh-service-card abh-bordered-card abh-interactive-card group flex h-full min-h-48 flex-col p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <div className="mb-6 flex items-start justify-between gap-4">
                            <span className="abh-service-index text-xs font-semibold uppercase tracking-[0.14em]">{String(itemIndex + 1).padStart(2, "0")}</span>
                            <span className="text-base font-medium text-[var(--accent-l)] dark:text-[var(--accent-d)]" style={hubId === "design" ? { color: "var(--brand-orange-text)" } : hubId === "doc" ? { color: "var(--brand-green-text)" } : undefined}>{item.price}</span>
                          </div>
                          <h3 className="flex flex-wrap items-center gap-2 font-heading text-xl font-medium leading-snug tracking-tight text-foreground md:text-2xl">
                            {item.name}
                            {itemHasBulk(hubId, section.title, item.name) && (
                              <span className="abh-bulk-label inline-flex h-[19px] shrink-0 items-center rounded-lg px-2 text-[0.58rem] font-semibold uppercase tracking-wide">Bulk</span>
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
          <p className="abh-eyebrow mb-2">Keep exploring</p>
          <div className="mt-2 rounded-xl bg-card/40 p-4 sm:p-5">
            <h2 id="other-hubs-title" className="font-heading text-2xl font-medium tracking-tight text-foreground md:text-3xl">Other service hubs</h2>
            <nav className="mt-3" aria-label="Other service hubs">
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {HUB_ORDER.filter((otherHubId) => otherHubId !== hubId).map((otherHubId) => {
                  const otherHub = HUBS[otherHubId]
                  return (
                    <Link
                      key={otherHubId}
                      href={hubRouteFor(otherHubId)}
                      className="group inline-flex min-h-10 items-center gap-2 rounded-sm px-2 py-2 text-sm font-medium transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      style={{ color: HUB_COLORS[otherHubId as HubKey].primary }}
                    >
                      <span className="text-current" aria-hidden="true"><HubIcon id={otherHubId} size={18} weight="regular" /></span>
                      {otherHub.title}
                    </Link>
                  )
                })}
              </div>
            </nav>
          </div>
        </section>
      </div>
    </div>
  )
                            } 
