// app/about/page.tsx
import "./about-page.css"
import { AboutPage } from "@/components/about-page"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageNoticeBell } from "@/components/page-notice-bell"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Our Story & Founder Theji",
  description: "Meet Theji, founder of ApexBytesHub (ABH), based in Bothaville and serving South Africa with print, design, CV/job help, e-services, and PC support.",
  path: "/about",
})

export default function AboutRoute() {
  return (
    <div className="abh-about-page min-h-screen bg-background">
      <Navbar />
      <PageNoticeBell page="about" />
      <div>
        <AboutPage />
      </div>
      <Footer />
    </div>
  )
} 
