// components/hero-section.tsx
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowDown, Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSun, Moon, Snowflake, Sun } from "@phosphor-icons/react"
import { WEATHER_THEME } from "@/lib/brand"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { getWeatherSnapshot, type WeatherCategory } from "@/lib/weather"
import { HomeServiceMarquee } from "@/components/home-service-marquee"
import { HeroBackdrop } from "@/components/hero-backdrop"
import "./hero-cursor-gradient.css"

const HERO_SUBHEAD = "Friendly print, design and tech support in Bothaville."

const WEATHER_ICON_MAP: Record<WeatherCategory, { Icon: typeof Sun; color: string }> = {
  "clear-day": { Icon: Sun, color: WEATHER_THEME.sun.light },
  "clear-night": { Icon: Moon, color: WEATHER_THEME.moon.light },
  "partly-cloudy-day": { Icon: CloudSun, color: WEATHER_THEME.sun.light },
  "partly-cloudy-night": { Icon: CloudMoon, color: WEATHER_THEME.moon.dark },
  cloudy: { Icon: Cloud, color: WEATHER_THEME.cloud.light },
  fog: { Icon: CloudFog, color: WEATHER_THEME.cloud.light },
  rain: { Icon: CloudRain, color: WEATHER_THEME.rain.light },
  thunderstorm: { Icon: CloudLightning, color: WEATHER_THEME.storm.light },
  snow: { Icon: Snowflake, color: WEATHER_THEME.snow.light },
}

function fallbackCategory(greeting: BusinessStatus["greeting"]): WeatherCategory {
  return greeting === "morning" || greeting === "afternoon" ? "clear-day" : "clear-night"
}

export function HeroSection() {
  const [mounted, setMounted] = useState(false)
  const [status, setStatus] = useState<BusinessStatus | null>(null)
  const [weatherCategory, setWeatherCategory] = useState<WeatherCategory | null>(null)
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

  useEffect(() => {
    if (!status?.isHoliday) return
    getWeatherSnapshot().then((snapshot) => {
      if (snapshot) setWeatherCategory(snapshot.category)
    })
  }, [status?.isHoliday])

  const showHolidayBanner = mounted && status?.isHoliday
  const displayCategory = weatherCategory ?? (status ? fallbackCategory(status.greeting) : "clear-day")
  const { Icon: WeatherIcon, color: weatherIconColor } = WEATHER_ICON_MAP[displayCategory]
  const heroCtaClass = "abh-site-cta abh-flat-control group/hero-cta relative inline-flex h-12 w-full items-center justify-center rounded-full px-7 text-base font-medium focus-visible:outline-none sm:w-[184px]"

  return (
    <section
      aria-label="Hero"
      className="abh-home-hero relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-4 pb-20 pt-[calc(var(--nav-h)+24px)] md:px-8 md:pb-24"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return
        const bounds = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty("--hero-pointer-x", `${event.clientX - bounds.left}px`)
        event.currentTarget.style.setProperty("--hero-pointer-y", `${event.clientY - bounds.top}px`)
      }}
    >
      {/* Full-viewport background illustration, washed out behind the hero
          copy. Using Hero (1).webp only for now — Hero (2).webp looks like
          its dark-mode counterpart (same scene, navy/orange), worth
          swapping in per-theme later if wanted. */}
      
<div aria-hidden="true" className="absolute inset-0 z-0">
  <HeroBackdrop />
  <div className="absolute inset-0 bg-gradient-to-b from-[var(--background)]/10 via-[var(--background)]/55 to-[var(--background)]" />
  <div aria-hidden="true" className="abh-home-hero__cursor-gradient absolute inset-0" />
</div>
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center">
        <div className="flex max-w-[980px] flex-col items-center text-center">
          {showHolidayBanner && status && (
            <span className="sr-only">
              <WeatherIcon size={16} style={{ color: weatherIconColor }} aria-hidden="true" />
              Tech, Design &amp; E-Service are closed today for {status.holidayName} — Print &amp; Docu is open as usual
            </span>
          )}
          <p className="mb-4 font-heading text-sm font-medium text-muted-foreground md:text-base">{HERO_SUBHEAD}</p>
          <h1 className="abh-home-title text-foreground" tabIndex={0}>
            <span className="sr-only">Design. Print. Upgrade.</span>
            <span aria-hidden="true" className="abh-home-title__visual block">
              <span className="abh-home-title__text">Design</span><span className="abh-home-title__dot" />{" "}
              <span className="abh-home-title__text">Print</span><span className="abh-home-title__dot" />{" "}
              <span className="abh-home-title__text">Upgrade</span><span className="abh-home-title__dot" />
            </span>
          </h1>
          <p className="mt-5 max-w-xl font-heading text-base leading-relaxed text-muted-foreground md:text-lg">Design, print &amp; tech, without the hassle.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/tools/quote"
              className={`${heroCtaClass} abh-site-cta-primary`}
            >
              Quote
            </Link>
            <Link
              href="/services"
              className={`${heroCtaClass} abh-site-cta-secondary`}
            >
              Services
            </Link>
          </div>
          <a
            href="#core-hubs-title"
            aria-label="Explore our services"
            className="abh-scroll-cue mt-16 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 md:bottom-8">
        <HomeServiceMarquee />
      </div>
    </section>
  )
}
 
