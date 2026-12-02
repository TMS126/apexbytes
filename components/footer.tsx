// components/footer.tsx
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

// ── QR code ────────────────────────────────────────────────────────────────
// Encodes ONLY the short chat link. The old code encoded the full link with a
// prefilled message (~150 chars → a dense ~57×57 grid) at 88px, which is far
// too small to scan. 25 characters = a 25×25 grid, drawn large, level M, on a
// white tile that provides the quiet zone scanners need (also in dark mode).
const QR_URL = `https://wa.me/${BIZ.whatsappPhoneE164.replace("+", "")}`
const QR_SIZE = 140

function FooterContent() {
  const pathname = usePathname()
  // AUDIT FIX: `theme` is "system" for people following their OS, which made
  // the logo filter wrong in dark mode. resolvedTheme is always light or dark.
  const { resolvedTheme } = useTheme()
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
            {/* One grid for the whole footer so the QR (right column, bottom)
                and the copyright line (bottom row) share the same bottom edge. */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-[1fr_auto_1fr] md:gap-x-12 md:gap-y-10">
              {/* ── Brand ── */}
              <div className="flex flex-col gap-6 md:col-start-1 md:row-start-1">
                <div className="flex items-center gap-2 select-none">
                  <div className="relative w-6 h-6 overflow-hidden rounded-[10px] shrink-0" aria-hidden="true">
                    <Image
                      src="/logo.png"
                      alt=""
                      fill
                      className={`object-contain transition-[filter] duration-300 ${mounted && resolvedTheme === "dark" ? "brightness-0 invert" : ""}`}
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

              {/* ── Quick links (centred) ── */}
              <nav className="flex flex-col items-center text-center md:col-start-2 md:row-start-1" aria-label="Footer navigation">
                <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Quick Links</h3>
                <ul className="flex flex-col items-center gap-3">
                  {FOOTER_NAV.map((page) => {
                    const isActive = pathname === page.path || pathname.startsWith(`${page.path}/`)
                    return (
                      <li key={page.label}>
                        <Link
                          href={page.path}
                          aria-current={isActive ? "page" : undefined}
                          // AUDIT FIX: transition-all → only what actually animates.
                          className={`text-base transition-[transform,color] duration-200 inline-block hover:translate-x-1 hover:text-brand-blue ${
                            isActive ? "font-medium text-zinc-900 dark:text-white" : "font-medium text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {page.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              {/* ── Connect: icons on top, QR pinned to the bottom ── */}
              <div className="flex flex-col items-center gap-8 text-center md:col-start-3 md:row-span-2 md:row-start-1 md:items-end md:justify-between md:text-right">
                <div className="flex flex-col items-center md:items-end">
                  <h3 className="mb-5 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Connect With us:</h3>
                  <div className="flex items-center justify-center gap-4 md:justify-end">
                    <a href={WA.general} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${BIZ.name} on WhatsApp`} title="WhatsApp" className="abh-footer-icon-link"><WhatsappLogo weight="regular" size={25} /></a>
                    <a href={`mailto:${BIZ.email}`} aria-label={`Email ${BIZ.name}`} title="Email" className="abh-footer-icon-link"><EnvelopeSimple weight="regular" size={25} /></a>
                    <a href={BIZ.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit ApexbytesHub on Facebook" title="Facebook" className="abh-footer-icon-link"><FacebookLogo weight="regular" size={25} /></a>
                    <a href={`tel:${BIZ.callPhoneE164}`} aria-label={`Call ${BIZ.name}`} title="Phone" className="abh-footer-icon-link"><Phone weight="regular" size={25} /></a>
                  </div>
                </div>

                {/* Caption sits ABOVE the code so the QR's bottom edge is flush. */}
                <div className="flex flex-col items-center md:items-end">
                  <p className="mb-3 text-xs font-medium text-muted-foreground">Scan to chat on WhatsApp</p>
                  <a
                    href={WA.general}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Scan the QR code, or tap, to message ${BIZ.name} on WhatsApp`}
                    className="block rounded-[14px] bg-white p-5 transition-shadow hover:shadow-[var(--shadow-card-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <QRCodeSVG
                      value={QR_URL}
                      size={QR_SIZE}
                      level="M"
                      title={`WhatsApp QR code for ${BIZ.name}`}
                      bgColor="#ffffff"
                      fgColor="#151515"
                    />
                  </a>
                </div>
              </div>

              {/* ── Legal row: bottom edge = QR bottom edge ── */}
              <div className="flex flex-col items-center gap-2 border-t border-border/50 pt-6 text-center md:col-span-2 md:col-start-1 md:row-start-2 md:flex-row md:items-end md:justify-between md:self-end md:text-left">
                {/* AUDIT FIX: the year comes from BIZ.year (fixed at build), not
                    new Date() in a client component, which can mismatch server
                    and browser around New Year. */}
                <p className="text-[0.78rem] font-medium leading-none text-muted-foreground">
                  © {BIZ.year} {BIZ.name}. All rights reserved.
                </p>
                <div className="relative z-10 flex items-center justify-center gap-4">
                  {/* py-2 -my-2 keeps the 44px-ish tap area without lifting the text off the shared bottom edge */}
                  <Link href="/terms" prefetch className="-my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">
                    Terms
                  </Link>
                  <span className="leading-none text-zinc-200 dark:text-zinc-700" aria-hidden="true">·</span>
                  <Link href="/privacy" prefetch className="-my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">
                    Privacy Policy
                  </Link>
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
