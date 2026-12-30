// components/about/about-team.tsx
"use client"

import { WhatsappLogo } from "@phosphor-icons/react"
import { BIZ } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"

const OWNER = {
  initials: "TM",
  name: "Theji M.",
  role: "Owner",
  note: "Runs Everything",
} as const

const TEAM = [
  { initials: "FK", name: "Faith K.", role: "Print & Docu Hub Assistant", note: "Helps with printing, copying, laminating & sending emails" },
  { initials: "MM", name: "Macky M.", role: "Print Hub Assistant", note: "Helps with printing, copying, typing services" },
  { initials: "RK", name: "Rethabile K.", role: "Print Hub Assistant", note: "Helps with copying, printing, laminating & sending emails" },
] as const

// Soft fill from the brand colour (flat UI: fills only, no borders or rings).
function tint(color: string, pct: number) {
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`
}

export function AboutTeam({ blueColor }: { blueColor: string }) {
  return (
    <section className="py-14 md:py-16" aria-labelledby="team-title">
      <div className="abh-card abh-frame p-5 md:p-8">
        <ScrollBounce>
          <div className="mb-6 text-center">
            <h2 id="team-title" className="abh-section-heading mb-3 text-3xl md:text-4xl">Who Runs {BIZ.name}</h2>
            <p className="abh-tagline mx-auto max-w-md text-center">
              Confidently run, hands-on service — every hub staffed by someone who lives right here in Kgotsong.
            </p>
          </div>
        </ScrollBounce>

        <ScrollBounce delay={0.05}>
          <div className="mb-10 flex justify-center">
            <a
              href={`https://wa.me/${BIZ.whatsappPhoneE164.replace("+", "")}?text=${encodeURIComponent(`Hi ${BIZ.name}! I'd like to get in touch.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="abh-underline-button group text-[0.88rem] font-medium text-muted-foreground transition-colors hover:text-[var(--link-foreground)]"
            >
              <WhatsappLogo size={16} weight="regular" className="text-current" aria-hidden="true" />
              Chat with the team on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </ScrollBounce>

        {/* Owner: featured, centered on top */}
        <ScrollBounce delay={0.1} className="mx-auto w-full max-w-md">
          <article
            className="flex flex-col items-center rounded-3xl px-6 py-8 text-center transition-transform duration-200 hover:-translate-y-1 md:py-10"
            style={{ background: tint(blueColor, 7) }}
            aria-label={`${OWNER.name}, ${OWNER.role}`}
          >
            <div
              className="mb-5 flex size-28 items-center justify-center rounded-full"
              style={{ background: tint(blueColor, 9) }}
              aria-hidden="true"
            >
              <div
                className="flex size-20 items-center justify-center rounded-full text-2xl font-semibold"
                style={{ background: tint(blueColor, 18), color: blueColor }}
              >
                {OWNER.initials}
              </div>
            </div>
            <span
              className="mb-3 inline-flex items-center justify-center rounded-full px-3 py-1 text-[0.72rem] font-medium uppercase tracking-[0.14em]"
              style={{ background: tint(blueColor, 14), color: blueColor }}
            >
              {OWNER.role}
            </span>
            <h3 className="abh-card-heading text-xl">{OWNER.name}</h3>
            <p className="abh-muted mt-2 text-center">{OWNER.note}</p>
          </article>
        </ScrollBounce>

        {/* Connector line from owner to the team */}
        <div className="mx-auto h-10 w-px bg-border" aria-hidden="true" />

        {/* Assistants: 3 equal, centered tiles */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Team members">
          {TEAM.map((member, index) => (
            <li key={member.initials} className="h-full">
              <ScrollBounce delay={0.1 + index * 0.08} className="h-full">
                <div className="flex h-full flex-col items-center rounded-3xl bg-muted/60 px-5 py-7 text-center transition-transform duration-200 hover:-translate-y-1">
                  <div
                    className="mb-4 flex size-[5.25rem] items-center justify-center rounded-full"
                    style={{ background: tint(blueColor, 8) }}
                    aria-hidden="true"
                  >
                    <div
                      className="flex size-16 items-center justify-center rounded-full text-lg font-semibold"
                      style={{ background: tint(blueColor, 16), color: blueColor }}
                    >
                      {member.initials}
                    </div>
                  </div>
                  <h3 className="abh-card-heading max-w-full text-base">{member.name}</h3>
                  <span className="mt-2 inline-flex max-w-full items-center justify-center rounded-full bg-background px-3 py-1 text-center text-[0.68rem] font-medium uppercase leading-snug tracking-[0.12em] text-muted-foreground">
                    {member.role}
                  </span>
                  <p className="abh-body mt-3 grow text-center text-sm leading-relaxed">{member.note}</p>
                </div>
              </ScrollBounce>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
