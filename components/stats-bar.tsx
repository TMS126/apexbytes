// components/stats-bar.tsx
"use client"

import { PlusCircle, Gear, Wrench, CalendarCheck } from "@phosphor-icons/react"
import { BIZ } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"

export function StatsBar() {
  const stats = [
    { icon: PlusCircle, value: BIZ.hubCount, label: "Service Hubs" },
    { icon: Gear, value: BIZ.serviceCount, label: "Services" },
    { icon: Wrench, value: "Fast", label: "Turnaround" },
    { icon: CalendarCheck, value: `${new Date().getFullYear() - parseInt(BIZ.yearFounded)}+ yrs`, label: "Experience" },
  ]

  return (
    <section aria-label="Key stats" className="px-4 md:px-8 py-10 md:py-14 text-center transition-colors duration-300">
      <ScrollBounce>
        <p className="abh-eyebrow mb-2 justify-center">By the Numbers</p>
        <h2 className="text-center font-sans font-medium text-2xl md:text-3xl text-foreground mb-8">What We Bring to the Table</h2>
      </ScrollBounce>
      <div className="abh-layout-grid abh-layout-grid--stats w-full max-w-[56rem] mx-auto" role="list" aria-label="Key stats">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <ScrollBounce key={stat.label} delay={i * 0.08} className="h-full">
              <div
                role="listitem"
                aria-label={`${stat.value} ${stat.label}`}
                className="abh-home-card group relative flex min-h-[150px] flex-col items-center justify-center gap-2 px-3 py-6 text-center"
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
