// components/footer.tsx
"use client"
import { useMounted } from "@/hooks/use-mounted"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { WhatsappLogo, EnvelopeSimple, FacebookLogo, Phone, Star } from "@phosphor-icons/react"
import { useEffect, useState } from "react"
import { BIZ, WA, FOOTER_NAV } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { FaqAccordion } from "@/components/footer/faq-accordion"
import { ChristmasHat } from "@/components/christmas-hat"

const QR_ASSETS = [
  { src: "/qr1.png", platform: "contact card", reason: "save our contact details", detail: "Add ApexBytesHub to your phone" },
  { src: "/qr2.png", platform: "Google review", reason: "leave us a review", detail: "Tell others how we helped" },
  { src: "/qr3.png", platform: "location", reason: "find ApexBytesHub", detail: "Open our location in Maps" },
  { src: "/qr4.png", platform: "website", reason: "visit our website", detail: "Explore ApexBytesHub online" },
  { src: "/qr5.png", platform: "Instagram", reason: "follow us on Instagram", detail: "See our latest work and updates" },
  { src: "/qr6.png", platform: "Facebook", reason: "visit us on Facebook", detail: "See our page and updates" },
  { src: "/qr7.png", platform: "email", reason: "email ApexBytesHub", detail: "Start an email with us" },
  { src: "/qr8.png", platform: "WhatsApp", reason: "chat on WhatsApp", detail: "Open a conversation with ApexBytesHub" },
  { src: "/qr9.png", platform: "phone", reason: "call ApexBytesHub", detail: "Open your phone dialler" },
] as const
type QrAsset = (typeof QR_ASSETS)[number]

function FooterContent() {
  const pathname = usePathname()
  // AUDIT FIX: `theme` is "system" for people following their OS, which made
  // the logo filter wrong in dark mode. resolvedTheme is always light or dark.
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const showFaq = pathname !== "/contact"
  const [qrAsset, setQrAsset] = useState<QrAsset>(QR_ASSETS[0])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setQrAsset((current) => {
      const candidates = QR_ASSETS.filter((asset) => asset.src !== current.src)
      return candidates[Math.floor(Math.random() * candidates.length)] ?? QR_ASSETS[0]
    }))
    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [pathname])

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
                  <span className="relative inline-flex shrink-0">
                    <span className="relative block h-6 w-6 overflow-hidden rounded-[10px]" aria-hidden="true">
                      <Image
                        src="/logo.png"
                        alt=""
                        fill
                        className={`object-contain transition-[filter] duration-300 ${mounted && resolvedTheme === "dark" ? "brightness-0 invert" : ""}`}
                      />
                    </span>
                    <ChristmasHat className="-right-[22%] -top-[16%] w-[76%]" />
                  </span>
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
                  className="abh-review-link inline-flex w-fit items-center gap-2 text-sm font-medium text-zinc-600 transition-colors dark:text-zinc-300"
                >
                  <Star size={15} weight="fill" className="text-[var(--brand-orange)]" aria-hidden="true" />
                  Leave a <span className="abh-google-word transition-colors">Google</span> review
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
                          className={`inline-block text-base hover:font-bold ${
                            isActive ? "font-bold text-zinc-900 dark:text-white" : "font-medium text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {page.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              {/* ── Connect: one icon grid with a square QR below it ── */}
              <div className="grid w-full max-w-[360px] grid-cols-4 items-center justify-items-center justify-self-center gap-4 text-center md:col-start-3 md:row-span-2 md:row-start-1 md:ml-auto md:justify-self-auto">
                <h3 className="col-span-4 text-[0.84rem] font-medium uppercase tracking-widest text-muted-foreground">Connect With us:</h3>
                <a href={WA.general} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${BIZ.name} on WhatsApp`} title="WhatsApp" className="abh-footer-icon-link flex justify-center"><WhatsappLogo weight="regular" size={25} /></a>
                <a href={`mailto:${BIZ.email}`} aria-label={`Email ${BIZ.name}`} title="Email" className="abh-footer-icon-link flex justify-center"><EnvelopeSimple weight="regular" size={25} /></a>
                <a href={BIZ.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit ApexbytesHub on Facebook" title="Facebook" className="abh-footer-icon-link flex justify-center"><FacebookLogo weight="regular" size={25} /></a>
                <a href={`tel:${BIZ.callPhoneE164}`} aria-label={`Call ${BIZ.name}`} title="Phone" className="abh-footer-icon-link flex justify-center"><Phone weight="regular" size={25} /></a>
                <div className="col-span-4 flex size-[220px] justify-center rounded-[14px] bg-white p-1">
                  <span className="abh-qr-tooltip-trigger relative inline-flex size-[210px]" aria-describedby="footer-qr-tooltip">
                    <Image src={qrAsset.src} alt={`QR code to ${qrAsset.platform} for ${BIZ.name}`} title={`QR code to ${qrAsset.platform}`} width={210} height={210} className="size-[210px] object-contain" priority={false} />
                    <span id="footer-qr-tooltip" role="tooltip" className="abh-contact-tip abh-tooltip-surface pointer-events-none absolute left-1/2 top-[calc(100%+0.45rem)] z-20 w-max -translate-x-1/2 px-2.5 py-1.5 text-center text-[0.68rem] leading-snug">
                      <span className="block font-medium text-foreground">Scan to {qrAsset.reason}</span>
                      <span className="block whitespace-nowrap text-muted-foreground">{qrAsset.detail}</span>
                    </span>
                  </span>
                </div>
              </div>

              {/* ── Legal row: bottom edge = QR bottom edge ── */}
              <div className="abh-footer-legal-row flex flex-col items-center gap-3 border-t border-border/50 pt-6 text-center md:col-span-3 md:col-start-1 md:row-start-2 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:text-left">
                {/* AUDIT FIX: the year comes from BIZ.year (fixed at build), not
                    new Date() in a client component, which can mismatch server
                    and browser around New Year. */}
                <p className="text-[0.78rem] font-medium leading-none text-muted-foreground">
                  © {BIZ.year} {BIZ.name}. All rights reserved.
                </p>
                <div className="abh-footer-legal-links flex items-center justify-center gap-4 md:col-start-2 md:row-start-1">
                  {/* py-2 -my-2 keeps the 44px-ish tap area without lifting the text off the shared bottom edge */}
                  <Link href="/terms" prefetch className="abh-flat-control -my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">
                    Terms
                  </Link>
                  <span className="leading-none text-zinc-200 dark:text-zinc-700" aria-hidden="true">·</span>
                  <Link href="/privacy" prefetch className="abh-flat-control -my-2 px-1 py-2 text-[0.78rem] font-medium leading-none text-muted-foreground transition-colors hover:text-brand-blue">
                    Privacy Policy
                  </Link>
                </div>
                <span aria-hidden="true" className="hidden md:block md:col-start-3" />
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
