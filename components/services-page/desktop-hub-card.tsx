// components/services-page/desktop-hub-card.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { ArrowUpRight, WarningCircle } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { HUB_COLORS, HUB_ON_COLOR, TOKEN } from "@/lib/brand"
import { HUBS, HubId } from "@/lib/data"
import { HUB_ICON } from "./mobile-hub-card"

// ── Types ──────────────────────────────────────────────────────────────────
interface DesktopHubCardProps {
  hubId: HubId
  hub: (typeof HUBS)[HubId]
  hubHasBulk: boolean
  hubHasNotice: boolean
  onClick: () => void
}

// ── Desktop hub card ───────────────────────────────────────────────────────
// Neutral card at rest. On hover / keyboard focus the card fills with the
// hub's own colour and text flips to that hub's verified --on-hub-* pair.
// The hub icon is oversized and bleeds off the RIGHT edge (overflow-hidden
// crops it). Text sits bottom-left, capped so it never runs under the icon.
export function DesktopHubCard({ hubId, hub, hubHasBulk, hubHasNotice, onClick }: DesktopHubCardProps) {
  const Icon = HUB_ICON[hubId]

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${hub.title}`}
      data-hub={hubId}
      data-hover-border
      style={{
        ["--hub-fill" as string]: HUB_COLORS[hubId].primary,
        ["--hub-on" as string]: HUB_ON_COLOR[hubId],
      }}
      className={cn(
        "abh-hub-card group relative flex h-full min-h-[280px] w-full flex-col justify-end overflow-hidden rounded-[14px] border-2 border-[color-mix(in_srgb,var(--hub-fill)_48%,var(--border))] p-6 text-left",
        "bg-card text-foreground transition-[background-color,border-color,box-shadow,transform,color] duration-200 motion-reduce:transition-none",
        "hover:border-[var(--hub-fill)] hover:bg-[var(--hub-fill)] hover:text-[var(--hub-on)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-lift)]",
        // AUDIT FIX: children flip to --hub-on on keyboard focus, so the fill must flip too
        "focus-visible:border-[var(--hub-fill)] focus-visible:bg-[var(--hub-fill)] focus-visible:text-[var(--hub-on)] focus-visible:-translate-y-0.5 focus-visible:shadow-[var(--shadow-card-lift)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-fill)]"
      )}
    >
      {/* ── Icon, cropped by the right edge ── */}
      <Icon
        size={180}
        weight="regular"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-10 top-1/2 -translate-y-[58%] transform-gpu",
          "text-muted-foreground/20 transition-[color,transform] duration-300 motion-reduce:transition-none",
          "group-hover:-translate-x-1 group-hover:text-[var(--hub-on)]/20",
          "group-focus-visible:-translate-x-1 group-focus-visible:text-[var(--hub-on)]/20"
        )}
      />

      {/* ── Status badges (top-left, away from the icon) ── */}
      {(hubHasNotice || hubHasBulk) && (
        <div className="absolute left-5 top-5 z-10 flex items-center gap-2">
          {hubHasNotice && (
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: "var(--card)", color: TOKEN.warningBg }}
              role="img"
              aria-label="Notice for some services in this hub"
            >
              <WarningCircle size={16} weight="fill" aria-hidden="true" />
            </span>
          )}
          {hubHasBulk && (
            <span
              className="rounded-full border px-3 py-1 text-[0.68rem] font-medium whitespace-nowrap"
              style={{ backgroundColor: "var(--bulk-ribbon-bg)", color: "var(--bulk-ribbon-text)", borderColor: "var(--border)" }}
            >
              Bulk pricing
            </span>
          )}
        </div>
      )}

      {/* ── Copy ── */}
      <div className="relative z-10 max-w-[62%]">
        <h3 className="mb-1.5 break-words font-sans text-[1.3rem] font-medium leading-tight transition-colors group-hover:text-[var(--hub-on)] group-focus-visible:text-[var(--hub-on)]">{hub.title}</h3>
        <p className="mb-4 text-[1.125rem] leading-snug text-muted-foreground transition-colors duration-200 group-hover:text-[var(--hub-on)]/85 group-focus-visible:text-[var(--hub-on)]/85 motion-reduce:transition-none">
          {hub.desc}
        </p>
        <span className="inline-flex items-center gap-1 text-[0.82rem] font-medium">
          <span className="abh-link-underline" style={{ ["--link-underline-color" as string]: "var(--hub-on)" }}>Explore</span>
          <ArrowUpRight
            size={14}
            weight="bold"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </span>
      </div>
    </button>
  )
} 
 
