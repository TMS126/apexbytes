// components/pricing-page/hub-compact-card.tsx
'use client'

// ── Imports ────────────────────────────────────────────────────────────────
import type { CSSProperties } from 'react'
import { SealPercent, DownloadSimple } from '@phosphor-icons/react'
import { HUBS, type HubId } from '@/lib/data'
import { HubIcon } from '@/components/services-page/shared'
import { hubTextColor } from './hub-shared'

// ── Types ──────────────────────────────────────────────────────────────────
interface HubCompactCardProps {
  hubId: HubId
  isSelected: boolean
  isActive: boolean
  isDark: boolean
  hubHasBulk: boolean
  onSelect: () => void
  onHover: () => void
  onDownload: () => void
}

// ── HubCompactCard — desktop selector (flat, no card chrome) ───────────────
//   Same flat pattern as the home-page hub tiles: no background or border at
//   rest, a soft hub tint when active, and a short hub-colour bar that grows
//   under the content on hover / selection.
export function HubCompactCard({
  hubId,
  isSelected,
  isActive,
  isDark,
  hubHasBulk,
  onSelect,
  onHover,
  onDownload,
}: HubCompactCardProps) {
  const hub = HUBS[hubId]
  const hubColor = hubTextColor(hubId, isDark)
  const total = hub.sections.reduce((n, s) => n + s.items.length, 0)
  const lit = isSelected || isActive

  return (
    <div className="group/hub relative h-full w-full" style={{ ['--hub-primary' as string]: hubColor } as CSSProperties}>
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={onHover}
        aria-pressed={isSelected}
        data-hub={hubId}
        className={[
          'relative flex h-full w-full flex-col items-start rounded-[14px] px-5 pt-6 pb-8 text-left',
          'transition-colors duration-200 active:scale-[0.98] motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-primary)]',
          lit ? 'bg-[color-mix(in_srgb,var(--hub-primary)_7%,transparent)]' : '',
        ].join(' ')}
      >
      {/* ── Icon + title ── */}
      <span
        className="mb-2.5 flex items-center gap-2.5 text-muted-foreground transition-colors duration-200"
        style={lit ? { color: hubColor } : undefined}
      >
        <HubIcon id={hubId} size={24} weight={lit ? 'fill' : 'regular'} color="currentColor" />
        <span className="text-lg font-medium leading-tight text-foreground" style={isSelected ? { color: hubColor } : undefined}>
          {hub.title}
        </span>
      </span>

      {/* ── Hovered: preview bullets. Idle: full description, never truncated ── */}
      {isActive ? (
        <ul className="mb-3 space-y-1">
          {hub.previews.slice(0, 3).map(p => (
            <li key={p} className="flex items-center gap-1.5">
              <span className="size-1 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-600" aria-hidden="true" />
              <span className="text-[0.95rem] text-muted-foreground">{p}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-3 text-[0.95rem] leading-relaxed text-muted-foreground">{hub.desc}</p>
      )}

      {/* ── Footer: service count + bulk flag ── */}
      <span className="mt-auto flex w-full items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{total} services</span>
        {hubHasBulk && (
          <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
            <SealPercent size={10} weight="fill" aria-hidden="true" />
            Bulk
          </span>
        )}
      </span>

      {/* ── Hover / selected bar ── */}
      <span
        aria-hidden="true"
        className={[
          'absolute bottom-3 left-5 h-0.5 bg-[var(--hub-primary)] transition-[width] duration-200 ease-out motion-reduce:transition-none',
          isSelected ? 'w-14' : 'w-0 group-hover/hub:w-14 group-focus-visible/hub:w-14',
        ].join(' ')}
      />
      </button>

      {/* AUDIT FIX: quick-download shortcut, revealed on hover/focus of the
          card — a sibling button (not nested — buttons can't contain
          buttons) sitting on top of the card's top-right corner. */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDownload() }}
        aria-label={`Download ${hub.title} pricing PDF`}
        className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity duration-150 hover:bg-[color-mix(in_srgb,var(--hub-primary)_14%,transparent)] hover:text-[var(--hub-primary)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-primary)] group-hover/hub:opacity-100"
      >
        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
      </button>
    </div>
  )
}
 
