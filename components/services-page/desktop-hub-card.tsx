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
  available: boolean
  closedLabel?: string
  onClick: () => void
}

// ── Desktop hub card ───────────────────────────────────────────────────────
// Neutral card at rest. On hover / keyboard focus the card fills with the
// hub's own colour and text flips to that hub's verified --on-hub-* pair.
// The hub icon is oversized and bleeds off the RIGHT edge (overflow-hidden
// crops it). Text sits bottom-left, capped so it never runs under the icon.
export function DesktopHubCard({ hubId, hub, hubHasBulk, hubHasNotice, available, closedLabel, onClick }: DesktopHubCardProps) {
  const Icon = HUB_ICON[hubId]

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!available}
      aria-label={available ? `Explore ${hub.title}` : `${hub.title}, closed. ${closedLabel ?? "Unavailable outside business hours"}`}
      data-hub={hubId}
      data-hover-border
      style={{
        ["--hub-fill" as string]: HUB_COLORS[hubId].primary,
        ["--hub-on" as string]: HUB_ON_COLOR[hubId],
      }}
      className={cn(
        "abh-hub-card abh-bordered-card abh-interactive-card group relative flex h-full min-h-[280px] w-full flex-col justify-end overflow-hidden p-6 text-left",
        "bg-card text-foreground",
        "hover:border-[var(--hub-fill)] focus-visible:border-[var(--hub-fill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-fill)]",
        !available && "cursor-not-allowed opacity-55 grayscale"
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
          "group-hover:-translate-x-1 group-hover:text-[var(--hub-fill)]/25",
          "group-focus-visible:-translate-x-1 group-focus-visible:text-[var(--hub-fill)]/25"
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
        <span role="heading" aria-level={2} className="mb-1.5 block break-words font-heading text-[1.3rem] font-medium leading-tight">{hub.title}</span>
        <p className="mb-4 text-[1.125rem] leading-snug text-muted-foreground">
          {hub.desc}
        </p>
        <span className="inline-flex items-center gap-1 text-[0.82rem] font-medium">
          {available ? <span className="abh-card-link">Explore</span> : <span className="text-muted-foreground">{closedLabel ?? "Closed"}</span>}
          {available && <ArrowUpRight
            size={14}
            weight="bold"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />}
        </span>
      </div>
    </button>
  )
} 
