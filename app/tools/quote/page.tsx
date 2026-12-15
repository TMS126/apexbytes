// app/tools/quote/page.tsx
import type { Metadata } from "next"
import { QuoteCalculatorWidget } from "@/components/quote-calculator"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BIZ } from "@/lib/brand"
import { ToolPageHeader } from "@/components/tools/tool-page-header"
import { ToolHelpAccordion } from "@/components/tools/tool-help-accordion"
import { ToolPageSurface } from "@/components/tools/tool-page-surface"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Quote Calculator",
  description: `Build a clear service estimate with ${BIZ.name}, then review and send it on WhatsApp.`,
  path: "/tools/quote",
})

const QUOTE_HELP = [
  { question: "How do I build a quote?", answer: "Choose a hub, open a service group, and use the plus button to add the services you need. You can adjust quantities or remove items before reviewing the estimate." },
  { question: "Are the prices final?", answer: "The calculator provides a clear estimate based on the current service list. ApexBytesHub can confirm the final price after checking your files, quantities, and requirements." },
  { question: "Can I change an item after adding it?", answer: "Yes. Use the plus and minus controls, edit the quantity where available, or remove the item and choose another service." },
  { question: "How do I send my quote request?", answer: "Review the total, then use View, PDF, or Send to share your quote request. Sending opens WhatsApp with the selected services and quantities ready for review." },
]

export default function QuotePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main id="main-content" className="abh-layout-container pb-28 pt-[calc(var(--nav-h)+2rem)] lg:pb-20">
        <ToolPageHeader title="Build your quote" />
        <ToolPageSurface className="mb-12 p-4 sm:p-6">
          <QuoteCalculatorWidget embedded />
        </ToolPageSurface>
        <ToolHelpAccordion title="Quote calculator help" items={QUOTE_HELP} />
      </main>
      <Footer />
    </div>
  )
}
