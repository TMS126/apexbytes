"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ScrollBounce } from "@/components/scroll-bounce"
import { cn } from "@/lib/utils"

export type EditorialPanelAction = {
  label: string
  href: string
  variant?: "primary" | "secondary" | "whatsapp"
  icon?: ReactNode
  className?: string
  onClick?: () => void
}

type EditorialActionPanelProps = {
  badgeText: string
  title: string
  description?: string
  actions: EditorialPanelAction[]
  titleId?: string
  ariaLabel?: string
  fullBleed?: boolean
  outerClassName?: string
}

function PanelAction({ action }: { action: EditorialPanelAction }) {
  const external = /^(https?:|mailto:|tel:)/i.test(action.href)
  const buttonClass = cn(
    "inline-flex min-h-12 items-center justify-center gap-3 text-base font-medium focus-visible:outline-none",
    action.variant === "whatsapp"
      ? "abh-wa-btn px-8 py-4 active:scale-95"
      : action.variant === "secondary"
        ? "abh-site-cta-secondary rounded-full px-7"
        : "abh-site-cta rounded-full px-7",
    action.className,
  )
  const content = <>{action.icon}{action.label}</>

  if (external) {
    return (
      <a
        href={action.href}
        target={action.href.startsWith("http") ? "_blank" : undefined}
        rel={action.href.startsWith("http") ? "noopener noreferrer" : undefined}
        onClick={action.onClick}
        className={buttonClass}
      >
        {content}
      </a>
    )
  }

  return (
    <Link href={action.href} onClick={action.onClick} className={buttonClass}>
      {content}
    </Link>
  )
}

export function EditorialActionPanel({
  badgeText,
  title,
  description,
  actions,
  titleId,
  ariaLabel = "Call to action",
  fullBleed = false,
  outerClassName,
}: EditorialActionPanelProps) {
  return (
    <section
      aria-label={ariaLabel}
      aria-labelledby={titleId}
      className={cn(
        "px-4 py-10 md:px-8 md:py-12",
        fullBleed && "-mx-4 w-[calc(100%+2rem)] md:-mx-8 md:w-[calc(100%+4rem)]",
        outerClassName,
      )}
    >
      <div className="abh-card abh-action-panel relative mx-auto overflow-hidden px-5 py-12 text-center transition-colors duration-300 md:px-10 md:py-16">
        <ScrollBounce className="relative z-10 mx-auto max-w-[750px]">
          <span className="abh-eyebrow mb-6">{badgeText}</span>
          <h2 id={titleId} className="abh-section-heading mb-4 text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="abh-body mx-auto mb-10 max-w-[500px] text-xl">{description}</p>
          ) : (
            <div className="mb-8" aria-hidden="true" />
          )}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {actions.map((action) => <PanelAction key={`${action.href}-${action.label}`} action={action} />)}
          </div>
        </ScrollBounce>
      </div>
    </section>
  )
}
