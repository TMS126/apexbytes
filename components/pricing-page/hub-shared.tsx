// components/pricing-page/hub-shared.tsx
'use client'

// ── Imports ────────────────────────────────────────────────────────────────
import { Plus, Check, SealPercent } from '@phosphor-icons/react'
import { HUBS, type HubId } from '@/lib/data'

// ── Turnaround times per hub ───────────────────────────────────────────────
export const TURNAROUND: Record<HubId, { label: string; detail: string }> = {
  print: {
    label: 'Ready while you wait',
    detail: 'B&W & colour prints done on the spot. Photos may take 5–10 min.',
  },
  doc: {
    label: '15 min – 1 hour',
    detail: 'Typing, CVs and letters done same session. Laminating is instant.',
  },
  design: {
    label: '1–3 business days',
    detail: 'Logos take 2–3 days. Flyers, posts and cards are usually 1 day.',
  },
  eservice: {
    label: 'Same session',
    detail: 'Most applications and checks done while you wait. Complex cases may vary.',
  },
  tech: {
    label: '30 min – same day',
    detail: 'Software installs are quick. Virus removal and OS installs may take a few hours.',
  },
}

// ── Colour helper ──────────────────────────────────────────────────────────
export function hubTextColor(hubId: HubId, isDark: boolean): string {
  const hub = HUBS[hubId]
  return isDark ? hub.tagStyleDark.color : hub.tagStyle.color
}

// ── Section header ─────────────────────────────────────────────────────────
export function SectionHeader({ title, color }: { title: string; color: string }) {
  return (
    <div className="mb-2.5">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground dark:text-foreground">
        {title}
      </p>
      <span
        className="block w-8 h-[3px] rounded-full mt-1.5 transition-colors duration-200"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
    </div>
  )
}

// ── Service row ────────────────────────────────────────────────────────────
export function ServiceRow({
  hubId,
  section,
  item,
  accent,
  justAdded,
  isBulk,
  onAdd,
  alwaysShowAdd = false,
}: {
  hubId: HubId
  section: string
  item: { name: string; price: string }
  accent: string
  justAdded: string | null
  isBulk: boolean
  onAdd: (section: string, name: string, price: string) => void
  alwaysShowAdd?: boolean
}) {
  const key = `${hubId}-${section}-${item.name}`
  const added = justAdded === key

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 group border-b border-border/70 dark:border-border/50 last:border-0">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[1.05rem] text-muted-foreground dark:text-muted-foreground truncate">
          {item.name}
        </span>
        {isBulk && (
          <span
            className="inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full shrink-0 transition-colors duration-200"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 8%, transparent)`, color: accent }}
          >
            <SealPercent size={9} weight="regular" aria-hidden="true" />
            Bulk
          </span>
        )}
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <span
          className="inline-flex items-center rounded-full px-2.5 py-1 text-base font-medium tabular-nums"
          style={{ backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`, color: accent }}
        >
          {item.price}
        </span>
        <button
          type="button"
          onClick={() => onAdd(section, item.name, item.price)}
          aria-label={added ? 'Added to quote' : `Add ${item.name} to quote`}
          className={[
            'rounded-lg flex items-center justify-center transition-[opacity,background-color,transform] duration-200 active:scale-90',
            alwaysShowAdd ? 'size-8 opacity-100' : 'size-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
          ].join(' ')}
          style={{
            backgroundColor: added ? accent : `color-mix(in srgb, ${accent} 10%, transparent)`,
            color: added ? 'white' : accent,
          }}
        >
          {added
            ? <Check size={11} weight="regular" aria-hidden="true" />
            : <Plus size={11} weight="regular" aria-hidden="true" />
          }
        </button>
      </div>
    </div>
  )
}
