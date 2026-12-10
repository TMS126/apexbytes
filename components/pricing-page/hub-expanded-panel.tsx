// components/pricing-page/hub-expanded-panel.tsx
'use client'

// ── Imports ────────────────────────────────────────────────────────────────
import { Clock } from '@phosphor-icons/react'
import { HUBS, sortItemsByPrice, type HubId } from '@/lib/data'
import { PdfPillButton } from './shared'
import { SectionHeader, ServiceRow, TURNAROUND, hubTextColor } from './hub-shared'

// ── Types ──────────────────────────────────────────────────────────────────
interface HubExpandedPanelProps {
  hubId: HubId
  accent: string
  isDark: boolean
  justAdded: string | null
  onAdd: (section: string, name: string, price: string) => void
  onDownload: () => void
  hasBulk: (section: string, name: string) => boolean
}

// ── HubExpandedPanel — desktop: identity + services, flat (no card shell) ──
export function HubExpandedPanel({
  hubId,
  accent,
  isDark,
  justAdded,
  onAdd,
  onDownload,
  hasBulk,
}: HubExpandedPanelProps) {
  const hub = HUBS[hubId]
  const hubColor = hubTextColor(hubId, isDark)
  const total = hub.sections.reduce((n, s) => n + s.items.length, 0)
  const turnaround = TURNAROUND[hubId]

  return (
    <section className="mt-6" aria-label={`${hub.title} pricing`}>
      <span aria-hidden="true" className="block h-px w-full bg-border" />
      <p role="status" className="sr-only">Showing {hub.title} pricing, {total} services</p>

      {/* key remounts the block per hub so the entrance animation replays */}
      <div key={hubId} className="animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-stretch">
          {/* ── Left: hub identity ── */}
          <div className="px-6 pt-6 pb-6">
            <h2 className="mb-1 text-3xl font-medium leading-tight tracking-tight" style={{ color: hubColor }}>
              {hub.title}
            </h2>
            <p className="mb-4 text-base font-medium" style={{ color: hubColor, opacity: 0.7 }}>
              {total} services
            </p>

            <ul className="mb-6 space-y-1.5">
              {hub.sections.map(s => (
                <li key={s.title} className="flex items-center gap-2">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: hubColor, opacity: 0.5 }}
                    aria-hidden="true"
                  />
                  <span className="text-[0.95rem] text-muted-foreground dark:text-muted-foreground">{s.title}</span>
                </li>
              ))}
            </ul>

            <PdfPillButton
              label={hub.title}
              ariaLabel={`Download ${hub.title} pricing PDF`}
              onClick={onDownload}
              size="sm"
              color={hubColor}
            />
          </div>

          {/* ── Right: services list ── */}
          <div className="max-h-[460px] divide-y divide-border/70 overflow-y-auto dark:divide-border/70">
            {hub.sections.map(section => (
              <div key={section.title} className="px-6 py-4">
                <SectionHeader title={section.title} color={hubColor} />
                {sortItemsByPrice(section.items).map(item => (
                  <ServiceRow
                    key={item.name}
                    hubId={hubId}
                    section={section.title}
                    item={item}
                    accent={accent}
                    justAdded={justAdded}
                    isBulk={hasBulk(section.title, item.name)}
                    onAdd={onAdd}
                    alwaysShowAdd={false}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── Shared footer ── */}
        <div className="flex items-center justify-between gap-4 border-t border-border px-6 py-3.5">
          <div className="flex min-w-0 items-start gap-2">
            <Clock size={13} weight="bold" className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-sm font-medium" style={{ color: hubColor }}>{turnaround.label}</span>
              <span className="ml-1.5 text-sm text-muted-foreground">{turnaround.detail}</span>
            </div>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground">No hidden fees.</p>
        </div>
      </div>
    </section>
  )
}
