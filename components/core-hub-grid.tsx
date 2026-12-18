// components/core-hub-grid.tsx
// Landing-page "What We Can Help With" section: five hub cards stacked in
// one consistent, compact layout. Hub colour appears on hover only.

import { ScrollBounce } from "@/components/scroll-bounce"
import { HomeHubCard } from "@/components/home-hub-card"
import { HUB_ORDER } from "@/components/services-page/lib"

// ============================================================
// SECTION
// ============================================================
export function CoreHubGrid() {
  return (
    <section className="px-4 py-20 md:px-8 md:py-28" aria-labelledby="core-hubs-title">
      <div className="abh-layout-container abh-layout-container--wide">
        <ScrollBounce>
          <div className="mb-8 max-w-2xl text-left md:mb-10">
            <p className="abh-eyebrow mb-3">A clear place to start</p>
           // components/core-hub-grid.tsx — REPLACE line 19
            <h2 id="core-hubs-title" className="abh-section-heading mt-0 scroll-mt-[calc(var(--nav-h)+16px)] text-left">
              What we can help with
            </h2>
            <p className="abh-tagline mt-3 max-w-lg">
              Five focused hubs, one friendly place to get things done.
            </p>
          </div>
        </ScrollBounce>

        <ul className="flex flex-col gap-3 md:gap-5">
          {HUB_ORDER.map((hubId, index) => (
            <li key={hubId} data-keep-border className="abh-home-card border-b border-border/65 pb-3 last:border-b-0 md:pb-5">
              <ScrollBounce delay={index * 0.06}>
                <HomeHubCard hubId={hubId} />
              </ScrollBounce>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
