// components/pricing-page/hub-card.tsx
'use client'

// ── Imports ────────────────────────────────────────────────────────────────
import { CaretDown, CaretUp } from '@phosphor-icons/react'
import { HUBS, sortItemsByPrice, type HubId } from '@/lib/data'
import { HubIcon } from '@/components/services-page/shared'
import { PdfPillButton } from './shared'
import { SectionHeader, ServiceRow, hubTextColor } from './hub-shared'

// ── Re-exports (index.tsx keeps importing from './hub-card') ───────────────
export { HubCompactCard } from './hub-compact-card'
export { HubExpandedPanel } from './hub-expanded-panel'

// ── Types ──────────────────────────────────────────────────────────────────
interface HubAccordionCardProps {
  hubId: HubId
  accent: string
  isDark: boolean
  isOpen: boolean
  hasOpened: boolean
  onToggle: () => void
  justAdded: string | null
  onAdd: (section: string, name: string, price: string) => void
  onRemove: (section: string, name: string, price: string) => void
  onDownload: () => void
  hasBulk: (section: string, name: string) => boolean
  hubHasBulk: boolean
  cardRef: (el: HTMLDivElement | null) => void
}

// ── HubAccordionCard — mobile full-width accordion ─────────────────────────
export function HubAccordionCard({
  hubId,
  accent,
  isDark,
  isOpen,
  hasOpened,
  onToggle,
  justAdded,
  onAdd,
  onDownload,
  hasBulk,
  hubHasBulk,
  cardRef,
}: HubAccordionCardProps) {
  const hub = HUBS[hubId]
  const hubColor = hubTextColor(hubId, isDark)
  const total = hub.sections.reduce((n, s) => n + s.items.length, 0)

  return (
    <div ref={cardRef} className="overflow-hidden rounded-lg bg-card transition-colors duration-200">
      {/* ── Header ── */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors duration-200 hover:bg-muted dark:hover:bg-secondary/40"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="text-muted-foreground" style={isOpen ? { color: hubColor } : undefined}>
            <HubIcon id={hubId} size={18} color="currentColor" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-medium text-foreground dark:text-white">{hub.title}</p>
            <p className="mt-0.5 text-[0.95rem] text-muted-foreground" style={isOpen ? { color: hubColor } : undefined}>
              <span className="font-medium">{total} services</span>
              {hubHasBulk ? ' · Bulk deals available' : ''}
            </p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-2">
          {isOpen
            ? <CaretUp size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            : <CaretDown size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          }
        </span>
      </button>

      {/* ── Body ── */}
      <div
        className={`grid min-h-0 transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="min-h-0 overflow-hidden">
          {hasOpened && (
            <div className="border-t border-border/70 dark:border-border/70">
              <div className="divide-y divide-border/70 dark:divide-border/70">
                {hub.sections.map(section => (
                  <div key={section.title} className="px-4 py-3">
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
                        alwaysShowAdd={true}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border bg-background/60 px-4 py-3">
                <p className="text-sm text-muted-foreground">No hidden fees.</p>
                <PdfPillButton
                  label={hub.title}
                  ariaLabel={`Download ${hub.title} pricing PDF`}
                  onClick={onDownload}
                  size="sm"
                  color={hubColor}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 
