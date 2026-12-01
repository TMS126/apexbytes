// components/services-page/mobile-hub-card.tsx
"use client"

import type { CSSProperties } from "react"
import {
  ArrowUpRight, WarningCircle,
  Printer, FileText, PaintBrush, Globe, Desktop,
} from "@phosphor-icons/react"
import { HUB_ON_COLOR, TOKEN } from "@/lib/brand"
import { HUBS, HubId } from "@/lib/data"

// ============================================================
// SHARED HUB ICON MAP
// ============================================================
// Same icon set as the hero's HubIconField — shared by the desktop card,
// the hub finder, and the mobile cards so every place reads as one icon
// system.
export const HUB_ICON: Record<HubId, React.ElementType> = {
  print: Printer, doc: FileText, design: PaintBrush, eservice: Globe, tech: Desktop,
}

// ============================================================
// BULK BADGE — neutral background, bulk-ribbon text. Sits inline in the
// footer row (was absolutely positioned bottom-right, directly on top of
// the arrow icon on hubs with bulk pricing).
// ============================================================
function BulkPill() {
  return (
    <span
      className="px-3 py-1 rounded-full text-[0.68rem] font-medium whitespace-nowrap abh-shadow-badge border"
      style={{ backgroundColor: "var(--bulk-ribbon-bg)", color: "var(--bulk-ribbon-text)", borderColor: "var(--border)" }}
    >
      Bulk pricing
    </span>
  )
}

// ============================================================
// MOBILE HUB CARD — icon, title, description, arrow bottom-right.
// (The desktop variant now lives in desktop-hub-card.tsx.)
// ============================================================
export function MobileHubCard({
  hubId, hub, accent, hubHasBulk, hubHasNotice, onClick,
}: {
  hubId: HubId
  hub: (typeof HUBS)[HubId]
  accent: string
  hubHasBulk: boolean
  hubHasNotice: boolean
  onClick: () => void
}) {
  const Icon = HUB_ICON[hubId]

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${hub.title}`}
      data-hub={hubId}
      data-hover-border
      style={{ ["--hub-accent" as string]: accent, ["--hub-on" as string]: HUB_ON_COLOR[hubId] } as CSSProperties}
      className="abh-hub-card group relative flex min-h-[170px] w-full flex-col overflow-hidden rounded-[14px] border border-border bg-card/60 p-5 text-left text-foreground transition-[background-color,border-color,box-shadow,transform,color] duration-200 active:scale-[0.98] transform-gpu hover:border-[var(--hub-accent)] hover:bg-[var(--hub-accent)] hover:text-[var(--hub-on)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-lift)]
focus-visible:border-[var(--hub-accent)] 
      focus-visible:bg-[var(--hub-accent)] 
      focus-visible:text-[var(--hub-on)] focus-visible:-translate-y-0.5 focus-visible:shadow-[var(--shadow-card-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-accent)]
      sm:min-h-[184px] sm:p-6"
    >
      <div className="flex items-start justify-between mb-5">
        <Icon
          size={36}
          weight="regular"
          className="text-muted-foreground transition-colors duration-150 group-hover:text-[var(--hub-on)] group-focus-visible:text-[var(--hub-on)]"
          aria-hidden="true"
        />
        {hubHasNotice && (
          <WarningCircle
            size={18}
            weight="fill"
            aria-label="Notice for some services in this hub"
            style={{ color: TOKEN.warningBg }}
          />
        )}
      </div>

      <h3 className="mb-2 break-words font-heading text-[1.2rem] font-semibold leading-tight text-foreground transition-colors group-hover:text-[var(--hub-on)] group-focus-visible:text-[var(--hub-on)]">{hub.title}</h3>
      <p className="flex-1 text-[1.125rem] leading-7 text-muted-foreground transition-colors group-hover:text-[var(--hub-on)]/85 group-focus-visible:text-[var(--hub-on)]/85">{hub.desc}</p>

      <div className="flex items-center justify-between mt-3">
        {hubHasBulk ? <BulkPill /> : <span aria-hidden="true" />}
        <ArrowUpRight
          size={16}
          weight="regular"
          className="text-muted-foreground transition-colors duration-150 group-hover:text-[var(--hub-on)] group-focus-visible:text-[var(--hub-on)]"
          aria-hidden="true"
        />
      </div>
    </button>
  )
}
