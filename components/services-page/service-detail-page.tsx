// components/services-page/service-detail-page.tsx
"use client"

import Link from "next/link"
import type { CSSProperties } from "react"
import { ArrowUpRight, ClipboardText, Clock, ReadCvLogo, Star } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { BIZ, HUB_COLORS, HubKey, waLink } from "@/lib/brand"
import { HUBS, sortItemsByPrice } from "@/lib/data"
import { ReviewModal } from "@/components/review-modal"
import { BackPill } from "@/components/back-pill"
import { HubIcon } from "./shared"
import { getTurnaround, naturalServiceLabel, serviceRouteFor, hubRouteFor, HUB_ORDER, trackEvent, type SelectedService } from "./lib"

// Specific "how it works" copy per service category. Each line says what the
// client sends or brings, what we do, and how it is checked before handover.
// Falls back to a hub-level line if a category is ever added without an entry.
const HOW_IT_WORKS: Record<string, (name: string) => string> = {
  "print:Printing": (n) => `Send your file on WhatsApp or bring it on a flash drive. We check the page count and colour, print ${n} on A4, and you collect it while you wait.`,
  "print:Copying": (n) => `Bring the original. We run ${n} on the spot, check every page is straight and complete, and hand back your original with the copies.`,
  "print:Photo Printing": (n) => `Send your photos on WhatsApp or bring them on a flash drive. We choose the paper, print ${n}, and check the colour before handover.`,
  "doc:Typing + Printing": (n) => `Hand us your notes or send them on WhatsApp. We type them up, send you a proof to check, fix any changes, then print for ${n}.`,
  "doc:CV Services": (n) => `Tell us your work history, schooling and contact details. For ${n} we build the CV, you check it, and we correct it before you get the PDF and a printout.`,
  "doc:Other Documents": (n) => `Tell us what ${n} must say. We draft it, you confirm the names, dates and details, and then we print it or send it to you.`,
  "doc:Scanning": (n) => `Bring the paper originals. We scan them flat for ${n}, check every page is readable, and send the files by WhatsApp or email.`,
  "doc:Laminating": (n) => `Bring the item. We seal it for ${n}, check there are no bubbles or creases, and hand it back flat.`,
  "design:Logos": (n) => `Tell us your business name, colours and style. For ${n} we prepare draft ideas, you pick one and ask for changes, then we deliver the final files.`,
  "design:Business Cards": (n) => `Send your details and any logo. We lay out ${n}, you approve the proof, then we send the print-ready file or print it for you.`,
  "design:Flyers & Posters": (n) => `Give us the event or offer, the wording and the size. We design a draft for ${n}, you comment, and we finish a file ready to print or share.`,
  "design:Social Media": (n) => `Share your message and your brand look. We design ${n}, you approve it, and we send it sized for the platform you post on.`,
  "design:Invitations": (n) => `Send the occasion, date, venue and wording. We design ${n}, you check every detail, then we finalise it to send or print.`,
  "design:Business Profile": (n) => `Tell us what your business does and who it serves. We write and lay out ${n}, you review it, and we deliver the final document.`,
  "design:Revisions": (n) => `Send the design and tell us what to change. We make the edits for ${n} and send the updated version for you to approve.`,
  "eservice:SASSA": (n) => `Tell us what you need from SASSA. For ${n} we go through your documents together, complete the online step with your approval, and give you the reference number.`,
  "eservice:SARS": (n) => `Share your details and documents. For ${n} we go through what SARS asks for, submit with your approval, and give you the reference.`,
  "eservice:Online Applications": (n) => `Bring your documents and tell us which application. We fill in ${n} with you, check every field, submit it, and share the reference or next step.`,
  "eservice:Email Services": (n) => `Tell us what you need with your email. We do ${n} with you present, and confirm it works before you leave.`,
  "eservice:Business Services": (n) => `Tell us what your business needs. For ${n} we confirm the documents and details, complete the steps with your approval, and hand over the result.`,
  "eservice:Digital Setup": (n) => `Tell us what you want set up. We create and configure ${n} with you, then show you how to sign in and use it.`,
  "tech:Software": (n) => `Tell us what must be installed or fixed. We agree the price for ${n} first, do the work, and test it with you.`,
  "tech:Hardware": (n) => `Bring the device. We find the fault, quote before we start ${n}, repair or replace the part, and test it with you at handover.`,
  "tech:Support": (n) => `Describe the problem in person or on WhatsApp. We find the cause, agree the work for ${n}, fix it, and confirm it works.`,
  "tech:Windows & Office": (n) => `Bring the device. We confirm what must be kept, do ${n}, and test Windows or Office with you before handover.`,
}

function getHowItWorks(service: SelectedService) {
  const specific = HOW_IT_WORKS[`${service.hubId}:${service.sectionTitle}`]
  if (specific) return specific(service.name)
  switch (service.hubId) {
    case "print":
      return `For ${service.name}, send the file or bring the original. We confirm the format, quantity and finish, then produce and check the order before handover.`
    case "doc":
      return `For ${service.name}, we review your source documents and details with you, prepare the requested document, then check names, dates and formatting before you receive it.`
    case "design":
      return `For ${service.name}, we confirm your brief, audience, size and visual direction first. We prepare a draft for your feedback, then polish and deliver the approved design.`
    case "eservice":
      return `For ${service.name}, we check the required documents and portal steps together, complete the requested submission with your approval, then share any reference number or next steps.`
    case "tech":
      return `For ${service.name}, we first confirm the device issue and agree on the work and price. After the repair or setup, we test the result with you before handover.`
  }
}

export function ServiceDetailPage({ service }: { service: SelectedService }) {
  const { resolvedTheme } = useTheme()
  const hub = HUBS[service.hubId]
  const colors = HUB_COLORS[service.hubId as HubKey]
  const accent = resolvedTheme === "dark" ? colors.accentDark : colors.accentLight
  const turnaround = service.turnaround ?? getTurnaround(service.sectionTitle, service.name)
  const naturalLabel = naturalServiceLabel(service.name, service.sectionTitle)
  const requestHref = waLink(`Hi ${BIZ.name}, I'd like to request ${naturalLabel} (${hub.title}). Price shown: ${service.price}. Can you assist?`)
  const intakeHref = `/tools/intake-form?service=${encodeURIComponent(`${service.hubId}|${service.sectionTitle}|${service.name}`)}`
  const relatedServices = sortItemsByPrice(
    hub.sections.find((section) => section.title === service.sectionTitle)?.items.filter((item) => item.name !== service.name) ?? [],
  )

  return (
    <div data-hub={service.hubId} data-service-category={hub.title} className="min-h-screen bg-background pb-24">
      <header className="abh-editorial-hero abh-service-detail-hero">
        <BackPill href={`/services/${service.hubId}`} label={`Back to ${hub.title}`} ariaLabel={`Back to ${hub.title}`} className="mb-8" />
        <h1 className="abh-page-title mb-5">{service.name}</h1>
        <p className="abh-tagline max-w-2xl text-base md:text-lg">{service.desc || `Professional ${service.name.toLowerCase()} from the ${hub.title}.`}</p>
        <div className="abh-divider" />
      </header>

      <div id="service-actions" className="abh-layout-container flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-10">
        <span className="font-heading text-3xl font-medium tracking-tight md:text-4xl" style={{ color: accent }}>{service.price}</span>
        <span className="inline-flex items-center gap-2 text-base md:text-lg text-muted-foreground"><Clock size={16} aria-hidden="true" />{turnaround}</span>
        <a
          href={requestHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Request ${naturalLabel} from ${hub.title} on WhatsApp`}
          onClick={() => trackEvent("request_whatsapp", { hub_id: service.hubId, service_name: service.name, section_title: service.sectionTitle, price: service.price, had_file_attached: false })}
          className="abh-service-request-cta inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-[color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          style={{ "--accent-quote": "var(--brand-orange-text)", "--on-accent-quote": "var(--background)" } as CSSProperties}
        >
          Request on WhatsApp
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <Link
          href={intakeHref}
          className="abh-site-cta-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ClipboardText size={16} aria-hidden="true" />
          Start intake form
        </Link>
        <p className="w-full text-center text-xs text-muted-foreground">
          The intake form is already set to {service.name}.
        </p>
      </div>

      <div id="service-details" className="abh-layout-container grid scroll-mt-24 gap-5 md:grid-cols-2">
        <section className="abh-service-info-card abh-card-rule abh-bordered-card p-6 md:p-8" aria-labelledby="service-requirements">
          <p className="abh-eyebrow mb-3">Before you visit</p>
          <h2 id="service-requirements" className="font-heading text-2xl font-medium tracking-tight text-foreground">What to bring</h2>
          <ul className="mt-6 flex flex-col gap-3">
            {(service.requirements.length ? service.requirements : ["Bring your file, document or USB drive — we’ll guide you through the rest."]).map((requirement) => (
              <li key={requirement} className="flex gap-3 text-base leading-relaxed text-muted-foreground">
                <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                {requirement}
              </li>
            ))}
          </ul>
        </section>

        <section className="abh-service-info-card abh-card-rule abh-bordered-card p-6 md:p-8" aria-labelledby="service-overview">
          <p className="abh-eyebrow mb-3">Service overview</p>
          <h2 id="service-overview" className="font-heading text-2xl font-medium tracking-tight text-foreground">How it works</h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{getHowItWorks(service)}</p>
          {service.hubId === "eservice" && (
            <p className="mt-5 border-t border-border/60 pt-4 text-base leading-relaxed text-muted-foreground">
              Keep your account secure: do not send passwords or one-time codes over WhatsApp or email. Stay present and enter them yourself when an official portal asks for them.
            </p>
          )}
          {service.tips?.length ? (
            <div className="mt-6 border-t border-border/60 pt-5">
              <h3 className="text-sm font-medium text-foreground">Helpful tips</h3>
              <ul className="mt-3 flex flex-col gap-2">
                {service.tips.map((tip) => <li key={tip} className="text-sm leading-relaxed text-muted-foreground">{tip}</li>)}
              </ul>
            </div>
          ) : null}
        </section>
      </div>

      {service.sectionTitle === "CV Services" && (
        <section className="abh-layout-container mt-6" aria-labelledby="cv-writer-heading">
          <div className="abh-bordered-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-muted-foreground" aria-hidden="true">
                <ReadCvLogo size={20} />
              </span>
              <div>
                <p className="abh-eyebrow">Free self-service option</p>
                <h2 id="cv-writer-heading" className="mt-1 font-heading text-xl font-medium tracking-tight text-foreground">Write your CV online</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Build a clean CV with the CV Writer, then bring it in if you want a final check before sending it out.
                </p>
              </div>
            </div>
            <Link href="/tools/cv-writing" className="abh-site-cta-secondary inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              Open CV Writer
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="abh-layout-container mt-8 border-t border-[var(--line-rule)] pt-6" aria-labelledby="service-review-heading">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="abh-eyebrow">Your experience</p>
            <h2 id="service-review-heading" className="mt-1 font-heading text-xl font-medium tracking-tight text-foreground">
              Already used this service?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Help the next client know what to expect.</p>
          </div>
          <ReviewModal
            trigger={(
              <button type="button" className="abh-site-cta-secondary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                <Star size={16} weight="fill" aria-hidden="true" />
                Leave a review
              </button>
            )}
          />
        </div>
      </section>

      {relatedServices.length > 0 && (
        <section className="abh-layout-container mt-10 border-t border-[var(--line-rule)] pt-7" aria-labelledby="related-services-heading">
          <p className="abh-eyebrow mb-2">More in this category</p>
          <div className="mt-2 rounded-xl bg-card/40 p-4 sm:p-5">
            <h2 id="related-services-heading" className="font-heading text-2xl font-medium tracking-tight text-foreground">
              More {service.sectionTitle}
            </h2>
            <nav className="mt-3" aria-label={`More ${service.sectionTitle} services`}>
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {relatedServices.map((item) => (
                  <Link
                    key={item.name}
                    href={serviceRouteFor(service.hubId, service.sectionTitle, item.name)}
                    className="group inline-flex min-h-10 items-center gap-1.5 rounded-sm px-2 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{item.name}</span>
                    <span className="shrink-0 text-xs opacity-0 transition-opacity group-hover:opacity-100" style={{ color: accent }}>↗</span>
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </section>
      )}

      <section className="abh-layout-container mt-10 border-t border-[var(--line-rule)] pt-7" aria-labelledby="all-hubs-heading">
        <p className="abh-eyebrow mb-2">Explore the wider service menu</p>
        <div className="mt-2 rounded-xl bg-card/40 p-4 sm:p-5">
          <h2 id="all-hubs-heading" className="font-heading text-2xl font-medium tracking-tight text-foreground">
            Browse by hub
          </h2>
          <nav className="mt-3" aria-label="Service hubs">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {HUB_ORDER.map((hubId) => {
                const hubSelected = hubId === service.hubId
                return (
                  <Link
                    key={hubId}
                    href={hubRouteFor(hubId)}
                    aria-current={hubSelected ? "page" : undefined}
                    data-hub={hubId} className="abh-hub-link group inline-flex min-h-10 items-center gap-2 rounded-sm px-2 py-2 text-sm font-medium transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    style={{ color: (resolvedTheme === "dark" ? HUB_COLORS[hubId as HubKey].accentDark : HUB_COLORS[hubId as HubKey].accentLight) }}
                  >
                    <HubIcon id={hubId} size={20} color="currentColor" />
                    <span>{HUBS[hubId].title}</span>
                    <ArrowUpRight size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  </Link>
                )
              })}
            </div>
          </nav>
        </div>
      </section>

    </div>
  )
                                                                                                                                             } 
