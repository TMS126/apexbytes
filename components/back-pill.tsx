import Link from "next/link"
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr"
import { cn } from "@/lib/utils"

type BackPillProps = {
  href: string
  label: string
  ariaLabel?: string
  className?: string
}

/** Shared back control so gallery and tool routes use the same pill. */
export function BackPill({ href, label, ariaLabel, className }: BackPillProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel ?? label}
      className={cn(
        "inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-full bg-card px-4 text-sm font-medium text-muted-foreground shadow-[var(--ui-shadow-popup)] transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <ArrowLeft size={17} weight="regular" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  )
}
