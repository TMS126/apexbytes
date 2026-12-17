import Link from "next/link"
import { ArrowUpRight, Desktop, Globe, ReadCvLogo, WhatsappLogo } from "@phosphor-icons/react"
import { BIZ, waLink } from "@/lib/brand"

const PATHWAYS = [
  {
    id: "cv-and-applications",
    category: "CV and job applications",
    title: "CVs & job applications",
    icon: ReadCvLogo,
    description: "Get help creating or refreshing a CV, or preparing an online job application.",
    checklist: "Bring your ID, education and work-history details, any current CV, and the job advert or post number.",
    process: "We check what the task needs, confirm the service and price, then review the CV or application with you before delivery or submission.",
    href: "/services/doc",
    action: "See document services",
    message: `Hi ${BIZ.name}, I'd like help with a CV or job application. What information and documents should I bring?`,
  },
  {
    id: "pc-support",
    category: "PC and software support",
    title: "PC & software support",
    icon: Desktop,
    description: "Get help with software installation, troubleshooting, updates, and common computer issues.",
    checklist: "Tell us the device model and what is going wrong. Bring the device and charger; back up important files first if you can.",
    process: "We inspect the issue, agree the work and price before starting, then test the result with you at handover.",
    href: "/services/tech",
    action: "See tech services",
    message: `Hi ${BIZ.name}, I need help with a computer or software issue. What should I bring in for an assessment?`,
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
            Visit us in {BIZ.location}; get CV and job-application help remotely nationwide. Ask us whether your PC software issue can be handled online.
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
