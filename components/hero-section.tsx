// components/hero-section.tsx — full file
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowDown } from "@phosphor-icons/react"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { HomeServiceMarquee } from "@/components/home-service-marquee"
import { HeroBackdrop } from "@/components/hero-backdrop"
import "./hero-cursor-gradient.css"

export function HeroSection() {
  const [mounted, setMounted] = useState(false)
  const [status, setStatus] = useState<BusinessStatus | null>(null)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true)
      setStatus(getBusinessStatus())
    })
    const id = window.setInterval(() => setStatus(getBusinessStatus()), 60_000)
    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(id)
    }
  }, [])

  const showHolidayBanner = mounted && status?.isHoliday
  const heroCtaClass = "abh-site-cta abh-flat-control group/hero-cta relative inline-flex h-12 w-full items-center justify-center rounded-full px-7 text-base font-medium focus-visible:outline-none sm:w-[184px]"

  return (
    <section
      aria-label="Hero"
      className="abh-home-hero relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 pb-20 pt-[calc(var(--nav-h)+24px)] md:px-8 md:pb-24"
    >
      <div className="abh-home-hero__inner relative z-10 abh-layout-container flex w-full items-center">
        <div className="abh-home-hero__content flex w-full flex-col items-start text-left">
          {showHolidayBanner && status && (
            <span className="sr-only">
              Tech, Design &amp; E-Service are closed today for {status.holidayName} — Print &amp; Docu is open as usual
            </span>
          )}
          <div className="abh-home-hero__headline-row">
            <div className="abh-home-hero__copy">
              <h1
                className="abh-home-title text-foreground"
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
                  const visual = event.currentTarget.querySelector<HTMLElement>(".abh-home-title__visual")
                  if (!visual) return
                  const bounds = visual.getBoundingClientRect()
                  event.currentTarget.style.setProperty("--hero-text-pointer-x", `${event.clientX - bounds.left}px`)
                  event.currentTarget.style.setProperty("--hero-text-pointer-y", `${event.clientY - bounds.top}px`)
                }}
              >
                <span className="sr-only">Design. Print. Upgrade. Print, design and tech services in Bothaville.</span>
                <span aria-hidden="true" className="abh-home-title__visual">
                  <span className="abh-home-title__line">Design.</span>
                  <span className="abh-home-title__line">Print.</span>
                  <span className="abh-home-title__line">Upgrade.</span>
                </span>
              </h1>
              <p className="mt-5 max-w-xl font-heading text-base leading-relaxed text-muted-foreground md:text-lg">Design, print &amp; tech, without the hassle.</p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                Based in Kgotsong, Bothaville, with local in-person services and nationwide remote CV and job-application help. Message us to check whether your PC software task can be handled remotely.
              </p>
            </div>
            <div aria-hidden="true" className="abh-home-hero__image">
              <HeroBackdrop />
            </div>
          </div>
        </div>
        <div className="abh-home-hero__actions mt-8 flex w-full items-center justify-center gap-3">
          <Link href="/tools/quote" className={`${heroCtaClass} abh-site-cta-primary`}>Get a quote</Link>
          <Link href="/services" className={`${heroCtaClass} abh-site-cta-secondary`}>Services</Link>
        </div>
      </div>
      <a
        href="#core-hubs-title"
        aria-label="Explore our services"
        className="abh-home-hero__scroll abh-scroll-cue mx-auto mt-8 flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowDown size={18} aria-hidden="true" />
      </a>
      <div className="absolute inset-x-0 bottom-5 md:bottom-8">
        <HomeServiceMarquee />
      </div>
    </section>
  )
}
