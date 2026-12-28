
// app/services/[[...slug]]/page.tsx
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import type { Metadata } from "next"
import { ServicesPage } from "@/components/services-page"
import { ServiceDetailPage } from "@/components/services-page/service-detail-page"
import { ServiceHubRoutePage } from "@/components/services-page/hub-route-page"
import { CtaBar } from "@/components/strip-section"
import { Navbar } from "@/components/navbar"
import { GoogleReviewsStrip } from "@/components/google-reviews-strip"
import { Footer } from "@/components/footer"
import { HUBS } from "@/lib/data"
import { BIZ, waChatLink, type HubKey } from "@/lib/brand"
import { PageNoticeBell } from "@/components/page-notice-bell"
import { hubSlugToId, resolveServiceRoute, serviceRouteFor, hubRouteFor } from "@/components/services-page/lib"
import { pageMetadata } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import { DetHubAvailabilityNotice } from "@/components/services-page/det-hours"
import { isDetFrameworkHub } from "@/components/services-page/det-framework"

export const dynamic = "force-dynamic"

const HUB_SEO: Record<HubKey, { title: string; description: string }> = {
  print: {
    title: "Print & Copy Services",
    description: "Printing and photocopying in Bothaville, South Africa. Explore page printing, colour printing, copying and photo printing from ApexBytesHub.",
  },
  doc: {
    title: "CV & Job Application Help",
    description: "Nationwide remote CV creation, CV updates, cover letters and job-application help from ApexBytesHub, based in Bothaville, South Africa.",
  },
  design: {
    title: "Graphic Design Services",
    description: "Graphic design in Bothaville, South Africa, for logos, flyers, business cards, invitations and social media graphics from ApexBytesHub.",
  },
  eservice: {
    title: "Job & Government e-Service Help",
    description: "South African job, NSFAS, bursary and government e-service application help in Bothaville from ApexBytesHub.",
  },
  tech: {
    title: "PC Software Installation & Troubleshooting",
    description: "PC software installation and troubleshooting in Bothaville, with nationwide remote support where tasks can be handled online.",
  },
}

type RouteParams = Promise<{ slug?: string[] }>
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export async function generateMetadata({
  params,
}: {
  params: RouteParams
}): Promise<Metadata> {
  const { slug = [] } = await params

  if (slug.length === 3) {
    const resolved = resolveServiceRoute(slug[0], slug[1], slug[2])
    if (resolved) {
      const { hubId, sectionTitle, item } = resolved
      const title = `${item.name} — ${item.price} at ${BIZ.name}`
      const description = item.description || `${item.name} from the ${HUBS[hubId].title} at ${BIZ.name}. ${item.price}.`
      const ogUrl = `/api/og/service?hub=${encodeURIComponent(hubId)}&section=${encodeURIComponent(sectionTitle)}&service=${encodeURIComponent(item.name)}`
      const pageUrl = `${SITE_URL}${serviceRouteFor(hubId, sectionTitle, item.name)}`

      return {
        title,
        description,
        alternates: { canonical: pageUrl },
        openGraph: { title, description, url: pageUrl, images: [{ url: ogUrl, width: 1200, height: 630, alt: title }] },
        twitter: { card: "summary_large_image", title, description, images: [ogUrl] },
      }
    }
  }

  if (slug.length === 1) {
    const hubId = hubSlugToId(slug[0])
    if (hubId) {
      const seo = HUB_SEO[hubId]
      return pageMetadata({
        title: seo.title,
        description: seo.description,
        path: hubRouteFor(hubId),
      })
    }
  }

  return pageMetadata({
    title: "Services in South Africa",
    description: "ApexBytesHub is based in Bothaville, South Africa, with local in-person services and nationwide remote CV, job-application, and suitable PC software support.",
    path: "/services",
  })
}

export default async function ServicesRoute({
  params,
  searchParams,
}: {
  params: RouteParams
  searchParams: SearchParams
}) {
  const { slug = [] } = await params

  // ── Legacy query-string compatibility ──────────────────────────────
  // Old shared/bookmarked links used /services?hub=X&section=Y&service=Z
  // (or just ?hub=X). Redirect those to the new canonical path instead
  // of breaking them. Section/service were stored as raw titles/names in
  // the old query params, not slugs — so they're matched against the
  // real data directly here, not through resolveServiceRoute (which
  // expects slugs).
  if (slug.length === 0) {
    const sp = await searchParams
    const hubParam = typeof sp.hub === "string" ? sp.hub : undefined
    const sectionParam = typeof sp.section === "string" ? sp.section : undefined
    const serviceParam = typeof sp.service === "string" ? sp.service : undefined

    if (hubParam) {
      const hubId = hubSlugToId(hubParam)
      if (hubId) {
        if (sectionParam && serviceParam) {
          const section = HUBS[hubId].sections.find((s) => s.title === sectionParam)
          const item = section?.items.find((i) => i.name === serviceParam)
          if (section && item) redirect(serviceRouteFor(hubId, section.title, item.name))
        }
        redirect(hubRouteFor(hubId))
      }
    }
  }

  // ── Validate the route shape / resolve it, or return a real 404 ─────
  // Only two slug lengths are meaningful: 1 (hub) and 3 (hub/section/
  // service). Anything else — including a 3-segment slug that doesn't
  // resolve to a real service (stale or mistyped link) — is not a page
  // we publish, so answer with a 404 instead of a soft redirect.
  if (slug.length === 1 && !hubSlugToId(slug[0])) {
    notFound()
  }
  if (slug.length === 3 && !resolveServiceRoute(slug[0], slug[1], slug[2])) {
    notFound()
  }
  if (slug.length === 2 || slug.length > 3) {
    notFound()
  }

  const resolvedService = slug.length === 3 ? resolveServiceRoute(slug[0], slug[1], slug[2]) : null
  const selectedService = resolvedService ? {
    name: resolvedService.item.name,
    price: resolvedService.item.price,
    hubId: resolvedService.hubId,
    sectionTitle: resolvedService.sectionTitle,
    requirements: resolvedService.item.requirements,
    desc: resolvedService.item.description,
    turnaround: undefined,
    tips: resolvedService.item.tips ? [...resolvedService.item.tips] : undefined,
    notice: resolvedService.item.notice,
  } : null

  const accessHubId = selectedService?.hubId ?? (slug.length === 1 ? hubSlugToId(slug[0]) : null)
  const serviceContent = (
    <>
      {slug.length === 1 && <ServiceHubRoutePage hubId={hubSlugToId(slug[0])!} />}
      {slug.length === 0 && (
        <div>
          <Suspense fallback={null}>
            <ServicesPage />
          </Suspense>
        </div>
      )}
      {selectedService && <ServiceDetailPage service={selectedService} />}
      {!selectedService && <GoogleReviewsStrip />}
      <CtaBar
        title="Not sure what you need?"
        description="Just WhatsApp us and we'll guide you in the right direction."
        buttonText="Chat With Us"
        buttonHref={waChatLink()}
      />
    </>
  )

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageNoticeBell page="services" />
      <main id="main-content">
        {accessHubId && isDetFrameworkHub(accessHubId)
          ? <DetHubAvailabilityNotice hubId={accessHubId}>{serviceContent}</DetHubAvailabilityNotice>
          : serviceContent}
      </main>
      <Footer />
    </div>
  )
}
