import Link from "next/link"
import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  title: "Page not found — ApexBytesHub",
  description: "The page could not be found. Browse ApexBytesHub services or return to the homepage.",
  robots: { index: false, follow: false },
  alternates: null,
  openGraph: null,
  twitter: null,
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main
        id="main-content"
        className="abh-page-title-screen mx-auto flex min-h-auto md:min-h-[100svh] w-full max-w-2xl flex-col items-center justify-center px-6 py-24 text-center"
      >
        <p className="text-sm font-semibold tracking-[0.28em] text-muted-foreground">404</p>
        <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
          The link may be old or mistyped. Try the services catalog, or head back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="abh-site-cta abh-site-cta-primary inline-flex h-12 items-center justify-center rounded-full px-7 text-base font-medium"
          >
            Back home
          </Link>
          <Link
            href="/services"
            className="abh-site-cta abh-site-cta-secondary inline-flex h-12 items-center justify-center rounded-full px-7 text-base font-medium"
          >
            Browse services
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
