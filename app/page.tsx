// app/page.tsx
"use client"

import "./homepage.css"
import "./homepage-windows-cards.css"

import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { CoreHubGrid } from "@/components/core-hub-grid"
import { HomeServicePathways } from "@/components/home-service-pathways"
import { HowItWorks } from "@/components/how-it-works"
import { StatsBar } from "@/components/stats-bar"
import { TestimonialsSection } from "@/components/testimonials-section"
import { StripSection, CtaBar } from "@/components/strip-section"
import { Footer } from "@/components/footer"
import { BIZ, waChatLink } from "@/lib/brand"
import { PageNoticeBell } from "@/components/page-notice-bell"

export default function HomeRoute() {
  return (
    <div className="abh-homepage-layout min-h-screen bg-background">
      <Navbar />
      <PageNoticeBell page="home" />
      <main id="main-content">
        <div className="animate-fade-up">
          <HeroSection />
          <CoreHubGrid />
          <HomeServicePathways />
          <HowItWorks />
          <StatsBar />
          <TestimonialsSection />
          <StripSection />
          <CtaBar
            title="Ready to get started?"
            description={`WhatsApp us or visit us in ${BIZ.location} — we're always happy to help.`}
            buttonText="WhatsApp Us Now"
            buttonHref={waChatLink()}
          />
        </div>
      </main>
      <Footer />
    </div>
  )
}
