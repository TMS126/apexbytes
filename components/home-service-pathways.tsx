"use client"
import Link from "next/link"
import { ArrowUpRight, Desktop, Globe, ReadCvLogo, WhatsappLogo } from "@phosphor-icons/react"
import { BIZ, waLink } from "@/lib/brand"

const PATHWAYS = [
  {
    id: "cv-and-applications",
    category: "CV and job applications",
    title: "CVs & online job applications",
    icon: ReadCvLogo,
    description: "Get help creating or refreshing a CV, or follow the separate link for online job-application help.",
    checklist: "For CV work, bring your ID, education and work-history details, and any current CV. For an online application, bring the job advert or post number and its supporting documents.",
    process: "We confirm which service fits your task and its price, then review your CV details or work through the online application with you before submission.",
    href: "/services/doc",
    action: "See CV services",
    secondaryHref: "/services/eservice",
    secondaryAction: "Online application help",
    message: `Hi ${BIZ.name}, I'd like help with a CV or job application. What information and documents should I bring?`,
  },
  {
    id: "pc-support",
    category: "PC and software support",
    title: "PC & software support",
    icon: Desktop,
    description: "Get help with software installation, troubleshooting, updates, and common computer issues.",
    checklist: "Message us first with the device model and issue. If an in-person assessment is needed, bring the device and charger; back up important files first if you can.",
    process: "We first check whether the issue can be handled remotely or needs an in-person assessment, agree the work and price before starting, then test the result with you.",
    href: "/services/tech",
    action: "See tech services",
    message: `Hi ${BIZ.name}, I need help with a computer or software issue. Can it be handled remotely, or should I bring the device in for an assessment?`,
  },
  {
    id: "government-eservices",
    category: "Government e-services",
    title: "Government e-services",
    icon: Globe,
    description: "Get guided help with online applications, profile updates, and document submissions.",
    checklist: "Bring your ID and task-specific supporting documents. Keep passwords and one-time codes private; enter them yourself during assistance.",
    process: "We check the required documents and price, work through the official portal with you, and share the confirmation or next step.",
    href: "/services/eservice",
    action: "See e-services",
    message: `Hi ${BIZ.name}, I need help with a government or online application. Which documents should I bring?`,
  },
] as const

export function HomeServicePathways() {
  return (
    <section className="px-4 py-14 md:px-8 md:py-20" aria-labelledby="home-service-pathways-title">
      <div className="abh-layout-container abh-layout-container--wide">
        <div className="mb-7 max-w-2xl md:mb-9">
          <p className="abh-eyebrow mb-2">Start with a common task</p>
          <h2 id="home-service-pathways-title" className="abh-section-heading mt-0 text-left">
            Know what to bring and what happens next
          </h2>
          <p className="abh-tagline mt-3 max-w-xl text-left">
                        Pick a common task to see what to bring and what happens next.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
          {PATHWAYS.map((pathway) => {
            const Icon = pathway.icon
            return (
              <article
                key={pathway.id}
                data-service-category={pathway.category}
                className="abh-card flex h-full flex-col p-5 md:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground" aria-hidden="true">
                    <Icon size={21} weight="regular" />
                  </span>
                  <div>
                    <p className="abh-eyebrow">{pathway.category}</p>
                    <h3 className="mt-1 font-heading text-xl font-medium tracking-tight text-foreground">{pathway.title}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{pathway.description}</p>
                <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">What to bring</h4>
                    <p className="mt-1 text-base leading-relaxed text-muted-foreground">{pathway.checklist}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">What happens next</h4>
                    <p className="mt-1 text-base leading-relaxed text-muted-foreground">{pathway.process}</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
                  <Link href={pathway.href} className="abh-site-cta-secondary inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                    {pathway.action}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  {"secondaryHref" in pathway && pathway.secondaryHref && pathway.secondaryAction && (
                    <Link href={pathway.secondaryHref} className="abh-flat-control inline-flex min-h-10 items-center gap-2 text-sm font-semibold">
                      {pathway.secondaryAction}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  )}
                  <a href={waLink(pathway.message)} target="_blank" rel="noopener noreferrer" className="abh-flat-control inline-flex min-h-10 items-center gap-2 text-sm font-semibold">
                    <WhatsappLogo size={16} weight="fill" aria-hidden="true" />
                    Ask on WhatsApp
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
