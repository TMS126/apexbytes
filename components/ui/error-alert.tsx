// components/ui/error-alert.tsx
import type { HTMLAttributes, ReactNode } from "react"
import { WarningCircle } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

type ErrorAlertProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  "data-slot"?: string
  /** `compact` sits under a single field; `overlay` sits on top of media. */
  variant?: "default" | "compact" | "overlay"
  /** Hide the icon only where the surrounding UI already shows one. */
  hideIcon?: boolean
}

/**
 * One error-warning surface for the whole site.
 *
 * Every form, upload panel and inline validation message uses this component
 * (or the matching `.abh-error-alert` class) so error colour, border, radius,
 * icon and spacing stay identical in light and dark themes.
 */
export function ErrorAlert({
  children,
  variant = "default",
  hideIcon = false,
  className,
  ...rest
}: ErrorAlertProps) {
  return (
    <div
      {...rest}
      role="alert"
      data-hover-border
      className={cn(
        "abh-error-alert",
        variant === "compact" && "abh-error-alert--compact",
        variant === "overlay" && "abh-error-alert--overlay",
        className
      )}
    >
      {!hideIcon && <WarningCircle weight="regular" aria-hidden="true" className="abh-error-alert-icon" />}
      <div className="abh-error-alert-body">{children}</div>
    </div>
  )
}
