// components/about/about-story.tsx
"use client"

import Image from "next/image"
import { WhatsappLogo, ShieldCheck, UsersThree } from "@phosphor-icons/react"
import { BIZ, ABOUT_VALUES } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { TheNakedTradersZAReveal } from "@/components/about/naked-traderz-reveal"
import { renderIcon } from "@/components/about/about-icons"

export function AboutStory({
  blueColor,
  blueOnCard,
  orangeOnCard,
  cardBg,
}: {
  blueColor: string
  blueOnCard: string
  orangeOnCard: string
  cardBg: string
}) {
  return (
    <section className="py-14 md:py-16" aria-labelledby="about-story-heading">
      <h2 id="about-story-heading" className="sr-only">Our story</h2>
      <div className="abh-card p-5 md:p-8">
        <ScrollBounce delay={0.15}>
          <div className="mb-10 text-center max-w-[720px] mx-auto">
            <p className="font-sans font-medium text-xl md:text-2xl leading-snug text-muted-foreground">
              &quot;Not everyone is tech-savvy — and that&apos;s exactly why we&apos;re here.&quot;
            </p>
            <p className="abh-body mt-4 text-base max-w-lg mx-auto text-center">
              We started with one goal: make technology, design, and important government services accessible to
              everyone in Kgotsong — no jargon, no stress, no overcharging.
            </p>
            <p className="abh-body mt-4 text-base max-w-lg mx-auto text-center">
              {BIZ.name} is a family-run, home-based multi-service business operating under the P.D.D.E.T.
              framework — Print, Docu, Design, E-Service, and Tech — serving Kgotsong and the greater Bothaville
              area since {BIZ.yearFounded}.
            </p>
            <p className="abh-body mt-4 text-base max-w-lg mx-auto text-center">
              We also help customers across South Africa with CVs and job applications remotely. For PC software
              installation or troubleshooting, message us to check whether your issue can be handled remotely.
            </p>
          </div>
        </ScrollBounce>

        {/* Card minimization: kept — a media unit (photo + caption) that
            needs a solid surface against the image, not a plain info box. */}
        <ScrollBounce delay={0.18}>
          <div className="relative max-w-[720px] mx-auto mb-14 rounded-lg">
            <div className="relative aspect-[16/9] overflow-hidden rounded-t-lg">
              <Image
                src="/storefront.webp"
                alt={`${BIZ.name} storefront in Kgotsong, Bothaville`}
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                style={{ background: `linear-gradient(to top, ${cardBg} 0%, color-mix(in srgb, ${cardBg} 12%, transparent) 45%, transparent 100%)` }}
                aria-hidden="true"
              />
            </div>
            <div className="bg-card px-6 py-6 text-center sm:px-7 sm:py-8 md:p-8 -mt-px rounded-b-lg">
              <h3 className="abh-card-heading text-xl mb-3 text-center">How It Started</h3>
              <p className="abh-body text-base leading-relaxed text-center">
                There was no ApexBytesHub yet — just a phone, WhatsApp, and a status update. A friend spotted a
                simple edited image Theji had posted and asked if he could design a logo. That request was for
                &quot;<TheNakedTradersZAReveal accentColor={blueOnCard} accentOrange={orangeOnCard} />&quot; — the very
                first thing Theji ever designed with a vector program, and the first logo he&apos;d ever made for
                anyone.
              </p>
              <p className="abh-body text-base leading-relaxed mt-3 text-center">
                It was 2021, maybe early 2022. There was no plan, no brief, no clue where it would lead — just a
                decision to give the person what they&apos;d asked for. That one logo turned into the realization that
                this could be more than a favor. Theji kept going, kept learning, and kept saying yes to the next
                request — until those requests became {BIZ.name}.
              </p>
              <p className="abh-body text-base leading-relaxed mt-3 text-center">
                Today he&apos;s the owner, the founder — the one who built this from a WhatsApp status into a real hub
                for the community that asked for it first.
              </p>
            </div>
          </div>
        </ScrollBounce>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-stretch">
          <ul className="flex h-full flex-col divide-y divide-border/60" aria-label="Our values">
            {ABOUT_VALUES.map((item, index) => (
              <li key={index} className="group flex min-w-0 flex-1 flex-col items-center justify-center gap-3 py-6 text-center first:pt-0 last:pb-0">
                <div className="abh-icon-chip flex h-10 w-10 shrink-0 items-center justify-center bg-background text-muted-foreground transition-colors group-hover:text-[var(--about-accent)]" style={{ ["--about-accent" as string]: blueColor }} aria-hidden="true">
                  {renderIcon(item.iconName, "w-7 h-7")}
                </div>
                <div className="min-w-0 max-w-sm text-center">
                  <h3 className="abh-card-heading text-base mb-1 text-center">{item.title}</h3>
                  <p className="abh-body text-base text-center">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <ScrollBounce delay={0.2} className="h-full">
            <div className="abh-card flex h-full flex-col items-center justify-center rounded-lg p-5 md:p-6" aria-label="Business overview">
              <div className="flex flex-col items-center gap-2 pb-6 text-center">
                <div className="group abh-icon-chip flex h-10 w-10 shrink-0 items-center justify-center bg-background text-muted-foreground transition-colors hover:text-[var(--about-accent)]" style={{ ["--about-accent" as string]: blueColor }}>
                  <UsersThree size={20} weight="regular" className="transition-colors group-hover:text-[var(--about-accent)]" aria-hidden="true" />
                </div>
                <div className="flex flex-col items-center text-center">
                  <p className="abh-card-heading text-base leading-none text-center">{BIZ.name}</p>
                  <p className="abh-eyebrow mt-1.5 justify-center text-center">Serving Kgotsong &amp; surrounds</p>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-3">
                {[
                  { value: <WhatsappLogo weight="regular" className="w-6 h-6" aria-hidden="true" />, label: "WhatsApp Ready" },
                  { value: <ShieldCheck weight="regular" className="w-6 h-6" aria-hidden="true" />, label: "Community Trusted" },
                ].map((stat, index) => (
                  <div key={index} className="group flex flex-col items-center justify-center rounded-lg bg-background p-5 text-center" style={{ ["--about-accent" as string]: blueColor }}>
                    <div className="abh-icon-chip mb-1 flex h-9 w-9 items-center justify-center bg-background text-muted-foreground transition-colors group-hover:text-[var(--about-accent)]">{stat.value}</div>
                    <p className="abh-eyebrow justify-center text-center">{stat.label}</p>
                  </div>
                ))}
              </div>

              <p className="abh-muted mt-6 max-w-sm text-center text-base">
                Walk-ins welcome · WhatsApp orders accepted · Ask us for a service-specific turnaround estimate
              </p>
            </div>
          </ScrollBounce>
        </div>
      </div>
    </section>
  )
}
