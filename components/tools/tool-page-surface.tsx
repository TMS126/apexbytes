import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function ToolPageSurface({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section
      data-keep-border
      className={cn(
        "rounded-lg border border-[var(--line-rule)] bg-card/40 p-4 md:p-6",
        className,
      )}
    >
      {children}
    </section>
  )
}
