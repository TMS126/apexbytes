// components/services-page/service-detail-modal/BulkHint.tsx
"use client"

import { Tag } from "@phosphor-icons/react"

// Single unit: a high-contrast neutral label and hint pill, plus its
// strikethrough price line underneath when a discount is active. Rendered as
// one self-contained block, meant to sit on its own row.
//
// FIX: the label used to be <span><svg/>text</span>. The global rule in
// app/no-borders.css (":has(> svg:only-child)") treats any element whose only
// child element is an svg as an icon-only chip and strips its background, so
// the dark "Bulk Deal" fill vanished. Wrapping the text in its own <span>
// means the svg is no longer the only child, so the label keeps its fill.
export function BulkHint({
  hint, isDiscount, baseUnitPrice, effRate, priceUnit, label = "Bulk Deal",
}: {
  hint: string; isDiscount: boolean
  baseUnitPrice: number; effRate: number; priceUnit: string | null
  label?: string
}) {
  // Keep both halves on explicit token pairings: the previous soft tint could
  // resolve to a dark surface while retaining a dark foreground in dark mode.
  const hintBackground = "var(--secondary)"
  const hintTextColor = "var(--foreground)"

  return (
    <div className="animate-in fade-in duration-200 flex flex-col items-center gap-2 px-1">
      <div className="inline-flex max-w-full items-stretch rounded-full overflow-hidden shadow-sm">
        <span
          className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-wider whitespace-nowrap"
          style={{ backgroundColor: "var(--foreground)", color: "var(--background)" }}
        >
          <Tag size={11} weight="fill" aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span
          className="inline-flex items-center px-3 py-1.5 text-[0.8rem] font-medium text-center"
          style={{ backgroundColor: hintBackground, color: hintTextColor }}
        >
          {hint}
        </span>
      </div>

      {isDiscount && (
        <p className="text-[0.82rem] font-medium text-muted-foreground dark:text-muted-foreground">
          <span className="line-through">R{baseUnitPrice}{priceUnit ? `/${priceUnit}` : ""}</span>
          {" → "}
          <span className="font-semibold text-foreground">R{effRate}{priceUnit ? `/${priceUnit}` : ""}</span>
          {" each"}
        </p>
      )}
    </div>
  )
}
