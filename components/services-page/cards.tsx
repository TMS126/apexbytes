// components/services-page/cards.tsx
"use client"

import { ArrowRight, CaretRight } from "@phosphor-icons/react"
import { HUBS, HubId } from "@/lib/data"
import { ServiceIcon } from "./shared"

// ============================================================
// CLOSING TAGLINE
// ============================================================
export function ClosingTagline() {
  return (
    <div className="mt-2 mb-4 text-center px-6 py-6">
      <p className="abh-eyebrow text-muted-foreground mb-3">Why ApexBytesHub</p>
      <p className="font-sans font-medium text-2xl md:text-3xl text-foreground leading-snug max-w-2xl mx-auto">
        From your first CV to your next big idea — one hub does it all, right here in Bothaville.
      </p>
      <div className="abh-divider" />
    </div>
  )
}

// ============================================================
// LEVEL 1 — SECTION CARD (desktop drill-down)
// ============================================================
export function SectionCard({
  section, accent, onClick,
}: {
  section: (typeof HUBS)[HubId]["sections"][number]
  accent: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ ["--card-accent" as string]: accent }}
      className="min-h-[190px] overflow-hidden rounded-[14px] border border-border bg-card p-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
          <h4 className="flex items-center gap-2 font-medium text-[1.08rem] text-foreground leading-tight break-words">
          <ServiceIcon name={section.title} size={20} />
          <span>{section.title}</span>
        </h4>
      </div>

      {section.desc && (
        <p className="text-[0.9rem] text-muted-foreground leading-relaxed mb-5">
          {section.desc}
        </p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-[0.82rem] font-semibold" style={{ color: accent }}>
          {section.items.length} service{section.items.length === 1 ? "" : "s"}
        </span>
        <CaretRight
          size={15}
          weight="bold"
          style={{ color: accent }}
          aria-hidden="true"
        />
      </div>
    </button>
  )
}

// ============================================================
// LEVEL 2 — SERVICE CARD (desktop drill-down)
// ============================================================
export function ServiceCard({
  item, accent, hasBulk = false, onAccent = "var(--on-brand-blue)", onClick,
}: {
  item: { name: string; price: string; description?: string }
  accent: string
  hasBulk?: boolean
  onAccent?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ ["--card-accent" as string]: accent, ["--hub-on" as string]: onAccent }}
      className="group/svccard min-h-[184px] flex flex-col overflow-hidden rounded-[14px] border border-border bg-card p-5 text-left transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-[var(--card-accent)] hover:text-[var(--hub-on)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-lift)] active:scale-[0.98]"
    >
      <div className="mb-3 flex min-h-[2.6rem] items-start gap-2">
        <span className="flex min-w-0 flex-1 items-start gap-2 text-[0.98rem] font-medium leading-snug text-foreground transition-colors group-hover/svccard:text-[var(--hub-on)]">
          <ServiceIcon name={item.name} size={19} />
          <span className="break-words">{item.name}</span>
        </span>
        {hasBulk && (
          <span className="inline-flex h-[19px] shrink-0 items-center rounded-[16px] px-2 text-[0.58rem] font-semibold uppercase leading-none tracking-wide" style={{ backgroundColor: accent, color: onAccent }}>
            Bulk
          </span>
        )}
      </div>

      <p className="mb-5 flex-1 text-[0.9rem] leading-relaxed text-muted-foreground transition-colors group-hover/svccard:text-[var(--hub-on)]/85">
        {item.description || "Tap to view full pricing and details."}
      </p>

      <span
        className="inline-flex items-center gap-1 text-[0.78rem] font-medium text-[var(--card-accent)] transition-colors duration-200 group-hover/svccard:text-[var(--hub-on)]"
      >
        View details
        <ArrowRight
          size={11}
          weight="bold"
          aria-hidden="true"
          className="transition-transform duration-200 group-hover/svccard:translate-x-0.5"
        />
      </span>
    </button>
  )
}
