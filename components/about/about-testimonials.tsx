// components/about/about-testimonials.tsx
"use client"

import { Quotes, Star, UserCircle } from "@phosphor-icons/react"
import { SAMPLE_REVIEWS } from "@/components/testimonials-section"
import { ScrollBounce } from "@/components/scroll-bounce"
import { ReviewModal } from "@/components/review-modal"
import { motion } from "framer-motion"

function CompactTestimonials() {
  return (
    <ul className="grid auto-rows-fr grid-cols-1 items-stretch gap-5 sm:grid-cols-3" aria-label="What clients say">
      {SAMPLE_REVIEWS.map((r, i) => {
        return (
            <motion.li
              key={r.name + i}
              className="abh-card abh-card-rule flex h-full min-w-0 flex-col items-center p-5 text-center"
              style={{ willChange: "transform, opacity" }}
              initial={false}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0, margin: "0px 0px 200px 0px" }}
              transition={{ duration: 0.5, ease: [0.05, 0.7, 0.1, 1], delay: i * 0.1 }}
            >
              <Quotes size={16} weight="regular" className="mb-2 text-muted-foreground" aria-hidden="true" />
              <p className="text-[0.92rem] font-normal text-muted-foreground leading-relaxed mb-3">{r.quote}</p>
              <div className="abh-icon-chip flex h-12 w-12 items-center justify-center mb-1.5 bg-background text-muted-foreground dark:text-muted-foreground" aria-hidden="true">
                <UserCircle size={30} weight="regular" />
              </div>
              <p className="abh-card-heading text-[0.9rem] truncate max-w-full">{r.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">Service: {r.serviceUsed}</p>
              <div className="mt-1 flex items-center gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star key={si} size={11} weight="regular" className={si < r.rating ? "text-muted-foreground" : "text-border"} aria-hidden="true" />
                ))}
              </div>
            </motion.li>
        )
      })}
    </ul>
  )
}

export function AboutTestimonials() {
  return (
    <section className="py-14 md:py-16" aria-labelledby="about-testimonials-title">
      <div className="abh-card p-5 md:p-8">
        <ScrollBounce>
          <div className="text-center mb-10">
            <h2 id="about-testimonials-title" className="abh-section-heading text-3xl md:text-4xl mb-3">What Our Clients Say</h2>
            <p className="abh-tagline max-w-md mx-auto text-center">
              Real people, real services — a few words from the community we serve.
            </p>
            <div className="abh-divider" style={{ maxWidth: "120px" }} />
          </div>
        </ScrollBounce>
        <CompactTestimonials />
        <ScrollBounce delay={0.15}>
          <div className="mt-8 flex justify-center">
            <ReviewModal
              trigger={(
                <button type="button" className="abh-site-cta-secondary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
                  <Star size={16} weight="fill" aria-hidden="true" />
                  Leave a review
                </button>
              )}
            />
          </div>
        </ScrollBounce>
      </div>
    </section>
  )
} 
