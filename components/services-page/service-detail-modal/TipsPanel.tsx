/* components/services-page/service-detail-modal/TipsPanel.tsx */
"use client"

import { Copy, CheckCircle } from "@phosphor-icons/react"

export function TipsPanel({ tips, isGeneric, accent, copied, onCopy }: {
  tips: string[]; isGeneric: boolean; accent: string; copied: boolean; onCopy: () => void
}) {
  if (tips.length === 0) return null
  return (
    <div className="text-left">
      <div className="mb-3 flex items-center justify-between gap-2">
        {isGeneric ? (
          <span className="text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground dark:text-muted-foreground">
            General tips for this hub
          </span>
        ) : <span />}

        <button
          type="button"
          onClick={onCopy}
          aria-label={copied ? "Tips copied" : "Copy tips"}
          title={copied ? "Tips copied" : "Copy tips"}
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-all active:scale-90"
          style={{ backgroundColor: `color-mix(in srgb, ${accent} 8%, transparent)`, color: copied ? "#16a34a" : accent }}
        >
          {copied ? (
            <span key="copied" className="flex items-center gap-1.5 text-[0.74rem] font-medium uppercase tracking-wider animate-in fade-in zoom-in-95 duration-150">
              <CheckCircle size={14} weight="regular" aria-hidden="true" />
              Copied
            </span>
          ) : (
            <span key="idle" className="flex items-center animate-in fade-in zoom-in-95 duration-150">
              <Copy size={14} weight="regular" aria-hidden="true" />
            </span>
          )}
        </button>
      </div>
      <ul className="space-y-3">
        {tips.map((tip, idx) => {
          // Bold the label before the colon (e.g. "What to bring: ...")
          // if present near the start of the line — leaves plain
          // sentences that just happen to contain a colon untouched.
          const colonIdx = tip.indexOf(":")
          const hasHeading = colonIdx > 0 && colonIdx < 40
          const heading = hasHeading ? tip.slice(0, colonIdx) : null
          const rest = hasHeading ? tip.slice(colonIdx + 1).trim() : tip

          return (
            <li key={idx} className="flex items-start gap-3">
              <span className="shrink-0 w-1.5 h-1.5 rounded-full mt-2" style={{ backgroundColor: accent }} aria-hidden="true" />
              <span className="abh-body text-base">
                {heading && (
                  <strong className="font-medium text-foreground dark:text-foreground">{heading}: </strong>
                )}
                {rest}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
} 
