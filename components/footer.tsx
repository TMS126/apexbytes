// components/footer.tsx
"use client"
import { useMounted } from "@/hooks/use-mounted"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { WhatsappLogo, EnvelopeSimple, FacebookLogo, Phone, Star } from "@phosphor-icons/react"
import { FooterQr } from "@/components/footer/footer-qr"
import "@/app/preview-refinements.css"
import { BIZ, WA, FOOTER_NAV } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { FaqAccordion } from "@/components/footer/faq-accordion"
import { ChristmasHat } from "@/components/christmas-hat"

function FooterContent() {
  const pathname = usePathname()
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const showFaq = pathname !== "/contact"

  return (
    <div className="border-t border-border/50 bg-background pt-16 pb-12">
      {showFaq && (
        <ScrollBounce>
          <div className="mb-14">
            <FaqAccordion />
          </div>
        </ScrollBounce>
      )}

      <div className="abh-layout-container">
        <div data-keep-border="true" className="abh-footer-shell rounded-lg border border-[var(--line-rule)] bg-[var(--footer-bg)] px-4 py-10 md:px-6 lg:px-8">
          <ScrollBounce>
            <div className="abh-footer-grid grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-x-12 md:gap-y-10">
              <div className="flex flex-col gap-6 md:col-start-1 md:row-start-1">
                <div className="flex items-center gap-2 select-none">
                  <span className="relative inline-flex shrink-0">
                    <span className="relative block h-6 w-6 overflow-hidden rounded-lg" aria-hidden="true">
                      <Image
                        src="/logo.png"
                        alt=""
                        fill
                        className={`object-contain transition-[filter] duration-300 ${mounted && resolvedTheme === "dark" ? "brightness-0 invert" : ""}`}
                      />
                    </span>
                    <ChristmasHat />
                  </span>
                  <h2 className="font-sans font-medium text-lg tracking-tight text-foreground dark:text-white">ApexBytesHub</h2>
                </div>
                <p className="max-w-xs text-base leading-relaxed text-muted-foreground dark:text-muted-foreground">
                  {BIZ.hubCount} hubs and {BIZ.serviceCount} services, all in one friendly place.
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground dark:text-muted-foreground">
                  Based in {BIZ.location}, with nationwide remote CV and job-application help. Ask us whether your PC software task can be handled remotely.
                </p>
                <a
                  href={BIZ.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="abh-review-link inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors dark:text-muted-foreground"
                >
                  <Star size={15} weight="fill" className="text-[var(--brand-orange)]" aria-hidden="true" />
                  Leave a <span className="abh-google-word transition-colors">Google</span> review
                </a>
              </div>

              <nav className="flex flex-col items-center text-center md:col-start-2 md:row-start-1 md:items-start md:text-left" aria-label="Footer navigation">
                <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Quick Links</h3>
                <ul className="flex flex-col items-center gap-3 md:items-start">
                  {FOOTER_NAV.map((page) => {
                    const isActive = pathname === page.path || pathname.startsWith(`${page.path}/`)
                    return (
                      <li key={page.label}>
                        <Link
                          href={page.path}
                          aria-current={isActive ? "page" : undefined}
                                                   className={`inline-block text-base hover:text-foreground ${isActive ? "font-bold text-foreground dark:text-white" : "font-medium text-muted-foreground dark:text-muted-foreground"}`}
                        >
                          {page.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <div className="flex w-full flex-col items-center justify-start text-center md:col-start-3 md:row-start-1 md:items-end md:text-right">
                <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Connect with us</h3>
                <div className="flex items-center gap-5">
                  <a href={WA.general} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${BIZ.name} on WhatsApp`} title="WhatsApp" className="abh-footer-icon-link"><WhatsappLogo weight="regular" size={25} aria-hidden="true" /></a>
                  <a href={`mailto:${BIZ.email}`} aria-label={`Email ${BIZ.name}`} title="Email" className="abh-footer-icon-link"><EnvelopeSimple weight="regular" size={25} aria-hidden="true" /></a>
                  <a href={BIZ.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${BIZ.name} on Facebook`} title="Facebook" className="abh-footer-icon-link"><FacebookLogo weight="regular" size={25} aria-hidden="true" /></a>
                  <a href={`tel:${BIZ.callPhoneE164}`} aria-label={`Call ${BIZ.name}`} title="Phone" className="abh-footer-icon-link"><Phone weight="regular" size={25} aria-hidden="true" /></a>
                </div>
              </div>

              <div className="abh-footer-base flex flex-col items-center gap-8 border-t border-border/50 pt-8 text-center md:col-span-3 md:col-start-1 md:row-start-2 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-end md:gap-6 md:text-left">
                <p className="text-[0.78rem] font-medium leading-none text-muted-foreground md:justify-self-start">© {BIZ.year} {BIZ.name}. All rights reserved.</p>
                <div className="md:justify-self-center"><FooterQr /></div>
                <div className="abh-footer-legal-links flex items-center justify-center gap-4 md:justify-self-end">
                  <Link href="/terms" prefetch className="abh-flat-control -my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">Terms</Link>
                  <span className="leading-none text-muted-foreground/40 dark:text-muted-foreground" aria-hidden="true">·</span>
                  <Link href="/privacy" prefetch className="abh-flat-control -my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">Privacy Policy</Link>
                </div>
              </div>
            </div>
          </ScrollBounce>
        </div>
      </div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="bg-background text-foreground">
      <FooterContent />
    </footer>
  )
}
