import type { ReactNode } from "react"
import { ToolBackLink } from "@/components/tools/tool-back-link"

type ToolPageHeaderProps = {
  title: string
  description?: string
  showBackLink?: boolean
  children?: ReactNode
}

export function ToolPageHeader({
  title,
  description,
  showBackLink = true,
  children,
}: ToolPageHeaderProps) {
  return (
    <header className="mx-auto mb-8 flex max-w-3xl flex-col items-center text-center">
      {showBackLink && <ToolBackLink />}
      <h1 className="abh-page-title abh-tool-page-title mb-3">{title}</h1>
      {description && (
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
      {children && <div className="mt-5 w-full">{children}</div>}
    </header>
  )
}
