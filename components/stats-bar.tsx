// components/stats-bar.tsx
"use client"

import { PlusCircle, Gear, Globe, CalendarCheck } from "@phosphor-icons/react"
import { BIZ } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"

export function StatsBar() {
  const stats = [
    { icon: PlusCircle, value: BIZ.hubCount, label: "Service Hubs" },
    { icon: Gear, value: BIZ.serviceCount, label: "Services" },
    { icon: Globe, value: "Nationwide", label: "Remote CV & job-application help" },
    { icon: CalendarCheck, value: `Since ${BIZ.yearFounded}`, label: "Serving Bothaville" },
  ]

  return (
    <section aria-label="Key facts" className="px-4 md:px-8 py-10 md:py-14 text-center transition-colors duration-300">
      <ScrollBounce>
        <p className="abh-eyebrow mb-2 justify-center">At a glance</p>
                <h2 className="abh-section-heading mb-8 mt-0 text-center">What We Bring to the Table</h2>
      </ScrollBounce>
      <div className="abh-layout-grid abh-layout-grid--stats abh-frame" role="list" aria-label="Key facts">
      {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <ScrollBounce key={stat.label} delay={i * 0.08} className="h-full">
              <div
                role="listitem"
                aria-label={`${stat.value} ${stat.label}`}
                className="abh-card relative flex h-full min-h-[150px] w-full min-w-0 flex-col items-center justify-center gap-2 px-3 py-6 text-center"
              >
                {/* Blue in light mode, seal orange in dark mode, always. */}
                <Icon size={24} weight="regular" aria-hidden="true" className="mb-0.5 text-[var(--brand-blue)] dark:text-[var(--brand-orange)]" />
                <div className="text-2xl font-medium text-foreground">{stat.value}</div>
                <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground sm:text-sm">{stat.label}</div>
              </div>
            </ScrollBounce>
          )
        })}
      </div>
    </section>
  )
} 
