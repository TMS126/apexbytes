// components/about-page.tsx
"use client"

import { useMounted } from "@/hooks/use-mounted"
import { useTheme } from "next-themes"
import { BRAND, THEME_BG } from "@/lib/brand"
import { ensureAccessible } from "@/lib/color"
import { AboutHeader } from "@/components/about/about-header"
import { AboutStory } from "@/components/about/about-story"
import { AboutTeam } from "@/components/about/about-team"
import { AboutStandards } from "@/components/about/about-standards"
import { AboutTestimonials } from "@/components/about/about-testimonials"
import { AboutMission } from "@/components/about/about-mission"

export function AboutPage() {
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted && resolvedTheme === "dark"

  const cardBg = isDark ? THEME_BG.dark.card : THEME_BG.light.card
  const blueColor = isDark ? BRAND.lightBlue : BRAND.blue
  const orangeColor = isDark ? BRAND.lightOrange : BRAND.orangeDark

  const blueOnCard = ensureAccessible(blueColor, cardBg, 4.5)
  const orangeOnCard = ensureAccessible(orangeColor, cardBg, 4.5)

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <main id="main-content" className="mx-auto max-w-[1240px] px-4 md:px-8">
        <AboutHeader />
        <AboutStory blueColor={blueColor} blueOnCard={blueOnCard} orangeOnCard={orangeOnCard} cardBg={cardBg} />
        <AboutTeam blueColor={blueColor} />
        <AboutStandards />
        <AboutTestimonials />
        <AboutMission />
      </main>
    </div>
  )
} 
