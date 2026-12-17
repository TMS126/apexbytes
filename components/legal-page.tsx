// components/legal-page.tsx
import type { ReactNode } from "react"
import { BIZ, waChatLink } from "@/lib/brand"

/**
 * Shared shell for the legal documents (Privacy Policy, Terms & Service
 * Policies). Keeping the header, intro card, typography and contact block
 * here means both pages stay visually identical as their copy changes.
 */
export function LegalPage({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string
  lastUpdated: string
  intro: ReactNode
  children: ReactNode
}) {
  return (
    // The fixed header grows to 118px (via --nav-h) whenever the maintenance
    // banner is showing, so the hero tracks that live variable rather than a
    // hardcoded header height.
    <div className="min-h-screen bg-background">
            <div className="abh-layout-container abh-layout-container--narrow pb-24">
        <div className="abh-editorial-hero abh-legal-hero mb-12">
          <span className="abh-eyebrow">Legal</span>
          <h1 className="abh-page-title mt-4">{title}</h1>
          <p className="abh-tagline mt-3 max-w-xl">
            {BIZ.name} &mdash; Last updated {lastUpdated}
          </p>
          <p className="mt-6 text-[1.08rem] leading-relaxed text-muted-foreground p-4 rounded-lg bg-card border border-border">
            {intro}
          </p>
        </div>

        <div className="space-y-10 text-[1.08rem] text-muted-foreground leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  )
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-medium text-xl text-foreground mb-3">{title}</h2>
      {children}
    </section>
  )
}

export function LegalContactCard() {
  return (
    <div className="mt-3 p-4 rounded-lg bg-card border border-border space-y-1">
      <p>
        <strong className="text-foreground">{BIZ.name}</strong>
      </p>
      <p>{BIZ.addressFull}</p>
      <p>
        Email:{" "}
        <a href={`mailto:${BIZ.email}`} className="text-[var(--link-foreground)] underline underline-offset-2">
          {BIZ.email}
        </a>
      </p>
      <p>
        Phone:{" "}
        <a href={`tel:${BIZ.callPhoneE164}`} className="text-[var(--link-foreground)] underline underline-offset-2">
          {BIZ.callPhone}
        </a>
      </p>
      <p>
        WhatsApp:{" "}
        <a href={waChatLink()} className="text-[var(--link-foreground)] underline underline-offset-2">
          {BIZ.whatsappPhone}
        </a>
      </p>
    </div>
  )
}
