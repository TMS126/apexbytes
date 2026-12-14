// components/pricing-page/hub-compact-card.tsx
'use client'

import type { CSSProperties } from 'react'
import { SealPercent } from '@phosphor-icons/react'
import { HUBS, type HubId } from '@/lib/data'
import { HubIcon } from '@/components/services-page/shared'
import { hubTextColor } from './hub-shared'

interface HubCompactCardProps {
  hubId: HubId
  isSelected: boolean
  isHovered: boolean
  isDark: boolean
  hubHasBulk: boolean
  onSelect: () => void
  onHover: () => void
}

// Desktop pricing selector: the resting state is intentionally minimal. Hover
// or keyboard focus previews the hub details; selecting it is always a click.
export function HubCompactCard({
  hubId,
  isSelected,
  isHovered,
  isDark,
  hubHasBulk,
  onSelect,
  onHover,
}: HubCompactCardProps) {
  const hub = HUBS[hubId]
  const hubColor = hubTextColor(hubId, isDark)
  const total = hub.sections.reduce((n, section) => n + section.items.length, 0)
  const lit = isSelected || isHovered

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHover}
      onFocus={onHover}
      aria-pressed={isSelected}
      data-keep-border
      data-hub={hubId}
      style={{ ['--abh-filter-accent' as string]: hubColor } as CSSProperties}
      className={[
        'abh-filter-card relative flex h-[15rem] w-full flex-col px-4 py-5 transition-colors duration-200 active:scale-[0.98] motion-reduce:transition-none',
        isHovered ? 'items-center justify-start' : 'items-center justify-center text-center',
      ].join(' ')}
    >
      <span
        className="flex w-full flex-col items-center gap-2.5 text-center transition-colors duration-200"
        style={lit ? { color: hubColor } : undefined}
      >
        <HubIcon id={hubId} size={44} weight={lit ? 'fill' : 'regular'} color="currentColor" />
        <span className="text-lg font-semibold leading-tight text-foreground" style={isSelected ? { color: hubColor } : undefined}>
          {hub.title}
        </span>
      </span>

      {isHovered && (
        <>
          <p className="mt-3 line-clamp-3 text-center text-[0.82rem] leading-snug text-muted-foreground">
            {hub.desc}
          </p>
          <span className="mt-auto flex items-center justify-center gap-1 pt-2 text-xs font-medium text-muted-foreground">
            {total} services
            {hubHasBulk && (
              <>
                <span aria-hidden="true">·</span>
                <SealPercent size={12} weight="fill" aria-hidden="true" />
                Bulk deals
              </>
            )}
          </span>
        </>
      )}

      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-1/2 h-0.5 w-14 -translate-x-1/2 rounded-full bg-[var(--hub-primary,var(--abh-filter-accent))]"
          style={{ ['--hub-primary' as string]: hubColor } as CSSProperties}
        />
      )}
    </button>
  )
}
