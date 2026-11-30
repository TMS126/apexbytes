"use client"
import { useMounted } from "@/hooks/use-mounted"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { WhatsappLogo, EnvelopeSimple, FacebookLogo, Phone, Star } from "@phosphor-icons/react"
import { QRCodeSVG } from "qrcode.react"
import { BIZ, WA, FOOTER_NAV } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { FaqAccordion } from "@/components/footer/faq-accordion"

function FooterContent() {
  const pathname = usePathname()
  const { theme } = useTheme()
  const mounted = useMounted()
  const showFaq = pathname !== "/contact"

  return (
    <div className="border-t border-border/50 bg-background pt-16 pb-12">
      {showFaq && (
        <ScrollBounce>
          <div className="px-6 md:px-10 lg:px-12 xl:px-16 mb-14 flex justify-center">
            <FaqAccordion />
          </div>
        </ScrollBounce>
      )}

      <div className="mx-4 md:mx-8">
      <div className="mx-auto max-w-[1280px] rounded-[14px] bg-[var(--footer-bg)] px-6 py-10 md:px-10">
      <ScrollBounce>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1fr_auto_1fr] md:gap-12">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2 select-none">
              <div
                className="relative w-6 h-6 overflow-hidden rounded-[10px] shrink-0"
                aria-hidden="true"
              >
                <Image
                  src="/logo.png"
                  alt=""
                  fill
                  className={`object-contain transition-[filter] duration-300 ${mounted && theme === "dark" ? "brightness-0 invert" : ""}`}
                />
              </div>
              <h2 className="font-sans font-medium text-lg tracking-tight text-zinc-900 dark:text-white">
                ApexBytesHub
              </h2>
            </div>
            <p className="text-base leading-relaxed text-zinc-600 dark:text-muted-foreground max-w-xs">
{BIZ.hubCount} hubs and {BIZ.serviceCount} services, all in one friendly place.
            </p>
            <a
              href={BIZ.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-brand-blue dark:text-zinc-300"
            >
              <Star size={15} weight="fill" className="text-[var(--brand-orange)]" aria-hidden="true" />
              Leave a Google review
            </a>
          </div>

          <nav className="flex flex-col items-center text-center" aria-label="Footer navigation">
            <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Quick Links</h3>
            <ul className="flex flex-col items-center gap-3">
              {FOOTER_NAV.map((page) => {
                const isActive = pathname === page.path || pathname.startsWith(`${page.path}/`)

                return (
                  <li key={page.label}>
                    <Link
                      href={page.path}
                      aria-current={isActive ? "page" : undefined}
                      className={`text-base transition-all duration-200 inline-block hover:translate-x-1 hover:text-brand-blue ${
                        isActive
                          ? "font-medium text-zinc-900 dark:text-white"
                          : "font-medium text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {page.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex flex-col items-center text-center md:items-end md:text-right">
            <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Connect With us:</h3>
            <div className="flex items-center justify-center gap-4 md:justify-end">
              <a href={WA.general} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${BIZ.name} on WhatsApp`} title="WhatsApp" className="abh-footer-icon-link"><WhatsappLogo weight="regular" size={25} /></a>
              <a href={`mailto:${BIZ.email}`} aria-label={`Email ${BIZ.name}`} title="Email" className="abh-footer-icon-link"><EnvelopeSimple weight="regular" size={25} /></a>
              <a href={BIZ.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit ApexbytesHub on Facebook" title="Facebook" className="abh-footer-icon-link"><FacebookLogo weight="regular" size={25} /></a>
              <a href={`tel:${BIZ.callPhoneE164}`} aria-label={`Call ${BIZ.name}`} title="Phone" className="abh-footer-icon-link"><Phone weight="regular" size={25} /></a>
            </div>
            <a href={WA.general} target="_blank" rel="noopener noreferrer" aria-label={`Scan the QR code to message ${BIZ.name} on WhatsApp`} className="mt-6 inline-flex flex-col items-center gap-2 rounded-[14px] border border-border/70 bg-background/70 p-3 text-xs text-muted-foreground transition-colors hover:text-foreground">
              <QRCodeSVG value={WA.general} size={88} level="H" title={`WhatsApp QR code for ${BIZ.name}`} bgColor="#ffffff" fgColor="#151515" />
              <span>Scan to WhatsApp</span>
            </a>
          </div>
        </div>
      </ScrollBounce>

      <ScrollBounce>
        <div className="mt-8 border-t border-border/50">
          <div className="max-w-[1280px] mx-auto pt-8 pb-8 px-6 md:px-10 flex flex-col md:grid md:grid-cols-3 items-center gap-4 text-center md:text-left">
            <p className="text-[0.78rem] font-medium text-muted-foreground md:text-left text-center">
              © {new Date().getFullYear()} {BIZ.name}. All rights reserved.
            </p>

            <div className="flex items-center justify-center gap-4 relative z-10">
              <Link
                href="/terms"
                prefetch
                className="text-[0.78rem] font-medium text-muted-foreground hover:text-brand-blue transition-colors py-2 px-1"
              >
                Terms
              </Link>
              <span className="text-zinc-200 dark:text-zinc-700" aria-hidden="true">
                ·
              </span>
              <Link
                href="/privacy"
                prefetch
                className="text-[0.78rem] font-medium text-muted-foreground hover:text-brand-blue transition-colors py-2 px-1"
              >
                Privacy Policy
              </Link>
            </div>

            <span aria-hidden="true" />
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
