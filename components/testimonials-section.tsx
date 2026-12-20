// components/testimonials-section.tsx
"use client"
import { useEffect, useState } from "react"
import { Star, Quotes, WhatsappLogo } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { HUB_COLORS, HUB_NAMES, HubKey, BIZ } from "@/lib/brand"
import { HubId } from "@/lib/data"
import { ScrollBounce } from "@/components/scroll-bounce"
import { ReviewModal } from "@/components/review-modal"

interface Review {
  name: string
  initials: string
  hubId: HubId
  serviceUsed: string
  rating: number
  quote: string
}

export const SAMPLE_REVIEWS: Review[] = [
  {
    name: "Sethembiso",
    initials: "SM",
    hubId: "doc",
    serviceUsed: "CV Writing & Design",
    rating: 5,
    quote: "They got my CV finished quickly and made sure it was ready before I even needed it. I'm really happy with how it turned out.",
  },
  {
    name: "Tseleng",
    initials: "TL",
    hubId: "doc",
    serviceUsed: "CV Printing",
    rating: 5,
    quote: "Quick and easy — my CV was printed and ready with no fuss at all. Thanks a lot for the help!",
  },
  {
    name: "Phumzile",
    initials: "PS",
    hubId: "doc",
    serviceUsed: "CV Job Seeker Package",
    rating: 5,
    quote: "The job seeker package came out sharp, exactly what I needed. Really happy with it, thank you!",
  },
]

function Stars({ rating, color }: { rating: number; color: string }) {
  return (
    <div role="img" className="flex items-center justify-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={13}
          weight="fill"
          style={{ ["--testimonial-accent" as string]: color }}
          className={i < rating ? "text-muted-foreground transition-colors group-hover:text-[var(--testimonial-accent)]" : "text-muted-foreground/40 dark:text-muted-foreground"}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

export function TestimonialsSection({
  reviews = SAMPLE_REVIEWS,
  title = "What Our Clients Say",
  subtitle = "Real people, real services — here's how we've helped the communities local and remotely.",
}: {
  reviews?: Review[]
  title?: string
  subtitle?: string
}) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  // next-themes can report a stale resolvedTheme after a reload with a saved
  // dark preference; the <html> class is the source of truth once mounted.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), [])
  const isDark = mounted && (resolvedTheme === "dark" || document.documentElement.classList.contains("dark"))

  const colorFor = (review: Review) => {
    const colors = HUB_COLORS[review.hubId as HubKey]
    return isDark ? colors.accentDark : colors.accentLight
  }
  const solidFor = (review: Review) => {
    const colors = HUB_COLORS[review.hubId as HubKey]
    return isDark ? colors.tagBgDark : colors.primary
  }

  return (
    <section className="abh-home-testimonials px-4 py-16 md:px-8">
      <div className="mx-auto max-w-[1300px]">
        <ScrollBounce>
          <div className="mb-12 text-center">
            <p className="abh-eyebrow mb-2">
              Testimonials
            </p>
                       <h2 className="abh-section-heading mb-3 text-center">{title}</h2>
            <p className="mx-auto mb-5 max-w-xl text-[1.05rem] font-medium text-muted-foreground dark:text-muted-foreground md:text-[1.2rem]">{subtitle}</p>
          </div>
        </ScrollBounce>

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
          {reviews.map((review, index) => {
            const accent = colorFor(review)
            const solid = solidFor(review)
            return (
              <ScrollBounce key={review.name + index} delay={index * 0.08} className="h-full">
                <article className="group abh-card flex h-full min-h-[360px] flex-col items-center justify-center overflow-hidden px-7 py-8 text-center" style={{ ["--testimonial-accent" as string]: accent }}>
                  <Quotes size={22} weight="fill" className="mb-4 shrink-0 text-muted-foreground opacity-50 transition-colors group-hover:text-[var(--testimonial-accent)]" aria-hidden="true" />
                  <p className="mb-6 max-w-[32ch] text-[1.05rem] font-medium leading-relaxed text-muted-foreground dark:text-muted-foreground">{review.quote}</p>
                  <div className="mt-auto flex flex-col items-center">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full text-[0.9rem] font-medium text-white" style={{ backgroundColor: solid }}>
                      {review.initials}
                    </div>
                    <p className="text-[1.05rem] font-medium text-foreground dark:text-foreground">{review.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Service: {review.serviceUsed}</p>
                    <span className="mt-2 rounded-full px-3.5 py-1.5 text-[0.76rem] font-medium" style={{ backgroundColor: solid, color: "var(--text-on-hub-tag)" }}>
                      {HUB_NAMES[review.hubId as HubKey]}
                    </span>
                    <div className="mt-2.5"><Stars rating={review.rating} color={accent} /></div>
                  </div>
                </article>
              </ScrollBounce>
            )
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
          <ReviewModal />
          <a
            href={`https://wa.me/${BIZ.whatsappPhoneE164.replace("+", "")}?text=${encodeURIComponent("Hi ApexBytesHub! I'd like to share my experience with you.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="abh-wa-btn inline-flex h-12 w-[190px] shrink-0 items-center justify-center gap-2 px-5 text-sm font-medium"
          >
            <WhatsappLogo size={17} weight="fill" aria-hidden="true" />
            Share on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
