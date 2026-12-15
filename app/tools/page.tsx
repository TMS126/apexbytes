// app/tools/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { FilePdf, FileText, ClipboardText, CurrencyDollar } from "@phosphor-icons/react/dist/ssr"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BIZ, WA } from "@/lib/brand"
import { CtaBar } from "@/components/strip-section"
import { ToolPageHeader } from "@/components/tools/tool-page-header"
import { ToolPageSurface } from "@/components/tools/tool-page-surface"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Tools",
  description: "Free tools from ApexBytesHub: build a quote, convert JPG to PDF, prepare a CV, and send service intake details.",
  path: "/tools",
})

const TOOLS = [
  { id: "jpg-to-pdf", name: "JPG to PDF", href: "/tools/jpg-to-pdf", description: "Arrange images and download a polished PDF.", Icon: FilePdf },
  { id: "cv-writing", name: "CV Writer", href: "/tools/cv-writing", description: "Build and review a clear, professional CV.", Icon: FileText },
  { id: "intake-form", name: "Intake Form", href: "/tools/intake-form", description: "Share the details we need for your service request.", Icon: ClipboardText },
  { id: "quote", name: "Quote Calculator", href: "/tools/quote", description: "Select services, adjust quantities, and prepare an estimate.", Icon: CurrencyDollar },
]

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main id="main-content" className="abh-layout-container pb-28 pt-[calc(var(--nav-h)+2rem)] lg:pb-20">
        <ToolPageHeader
          title="Tools"
          showBackLink={false}
          description={`Free, browser-based tools from ${BIZ.name} — no sign-up. Your information stays on your device unless you choose to send it.`}
        />
        <ToolPageSurface className="mb-12 p-4 sm:p-5">
          <div id="tool-grid" className="grid scroll-mt-28 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {TOOLS.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="group flex min-h-40 flex-col justify-between gap-6 rounded-lg border border-transparent bg-card/40 p-5 text-left transition-colors duration-200 hover:border-[var(--line-rule)] hover:bg-card/70 hover:shadow-[var(--ui-shadow-popup)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px"
              >
                <span className="flex size-11 items-center justify-center text-primary transition-colors group-hover:text-foreground">
                  <tool.Icon size={27} weight="regular" aria-hidden="true" />
                </span>
                <span className="block">
                  <span className="block font-semibold text-foreground">{tool.name}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{tool.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </ToolPageSurface>
        <CtaBar
          badgeText="Need a hand?"
          title="Simple tools, helpful people."
          buttonText="Get in Touch"
          buttonHref={WA.general}
        />
      </main>
      <Footer />
    </div>
  )
}
