// components/google-reviews-strip.tsx
"use client"

import { Quotes, Star } from "@phosphor-icons/react"
import type { CSSProperties } from "react"
import { BIZ } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"

// Update these two values whenever your Google profile changes.
const RATING = "5.0"
const REVIEW_COUNT = 4

// Google "Place ID" for the business (looks like ChIJ...). Paste it here and the
// "See all reviews" button opens the business on Google Maps.
// Find it: Google "Place ID Finder", search the business, copy the ID.
// Until it is filled in, the button falls back to a Google search for the business.
const GOOGLE_PLACE_ID = "ChIJX8us_c3Nlh4RVWzf-mG9iMk"
const ALL_REVIEWS_URL = GOOGLE_PLACE_ID
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("ApexBytesHub Bothaville")}&query_place_id=${encodeURIComponent(ChIJX8us_c3Nlh4RVWzf-mG9iMk)}`
  : "https://www.google.com/search?q=ApexBytesHub+Bothaville+Google+reviews"
// Verbatim from Google. Do not edit the wording.
const FEATURED_REVIEW = { quote: "Their service was best 👌", name: "Moses Setlhako" }
const REVIEWER_INITIALS = FEATURED_REVIEW.name
  .split(/\s+/)
  .map((part) => part[0] ?? "")
  .join("")
  .slice(0, 2)
  .toUpperCase()

export function GoogleReviewsStrip() {
  return (
    <section aria-labelledby="google-reviews-title" className="px-4 py-10 text-center md:px-8 md:py-14">
      <ScrollBounce>
        <div className="mx-auto max-w-2xl">
          <p className="abh-eyebrow mb-2 justify-center">Google reviews</p>
          <h2 id="google-reviews-title" className="abh-section-heading mb-4 mt-0 text-center">
            Rated {RATING} on Google
          </h2>
          <div
            className="mb-1 flex items-center justify-center gap-1"
            role="img"
            aria-label={`Rated ${RATING} out of 5 on Google, based on ${REVIEW_COUNT} reviews`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={20} weight="fill" className="text-[var(--brand-orange)]" aria-hidden="true" />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Based on {REVIEW_COUNT} Google reviews</p>

          <figure
            className="abh-card abh-interactive-card abh-google-featured-review mx-auto mt-8 max-w-xl p-6 text-center md:p-8"
            style={{ "--card-accent": "var(--brand-orange)" } as CSSProperties}
          >
            <div className="flex flex-col items-center gap-3">
              <div className="flex min-w-0 items-center justify-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--brand-orange)_12%,transparent)] text-[var(--brand-orange-text)]">
                  <Quotes size={19} weight="fill" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Featured review
                </span>
              </div>
              <span className="shrink-0 text-xs font-medium text-muted-foreground">Google</span>
            </div>
            <blockquote className="mx-auto mt-6 max-w-[30ch] text-xl font-semibold leading-[1.4] tracking-[-0.02em] text-foreground md:mt-7 md:text-2xl">
              <span aria-hidden="true" className="mr-1 text-[1.3em] leading-none text-[var(--brand-orange)]">“</span>
              {FEATURED_REVIEW.quote}
              <span aria-hidden="true" className="ml-1 text-[1.3em] leading-none text-[var(--brand-orange)]">”</span>
            </blockquote>
            <figcaption className="mt-7 flex flex-col items-center gap-3 border-t border-[var(--line-rule-soft)] pt-5 text-center">
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--line-rule-soft)] bg-[color-mix(in_srgb,var(--brand-orange)_12%,transparent)] text-sm font-bold tracking-wide text-[var(--brand-orange-text)]"
                aria-hidden="true"
              >
                {REVIEWER_INITIALS}
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-foreground">{FEATURED_REVIEW.name}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">Google reviewer</span>
              </span>
            </figcaption>
          </figure>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={ALL_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="abh-site-cta-secondary inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              See all reviews on Google<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href={BIZ.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="abh-site-cta-secondary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <Star size={16} weight="fill" aria-hidden="true" />
              Leave a review<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </ScrollBounce>
    </section>
  )
}
