import type { ReactNode } from "react"

type ToolPageSurfaceProps = {
  children: ReactNode
  className?: string
  as?: "div" | "section"
}

export function ToolPageSurface({ children, className = "", as: Element = "div" }: ToolPageSurfaceProps) {
  return (
    <Element
      data-keep-border
      className={`rounded-lg border border-[var(--line-rule)] bg-card/35 ${className}`}
    >
      {children}
    </Element>
  )
}
