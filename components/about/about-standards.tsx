// components/about/about-standards.tsx
"use client"

import { ABOUT_STANDARDS } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { renderIcon } from "@/components/about/about-icons"
import { motion } from "framer-motion"

export function AboutStandards() {
  return (
    <section className="py-14 md:py-16 bg-background" aria-labelledby="standards-title">
      <div className="abh-card p-5 md:p-8">
        <ScrollBounce>
          <div className="text-center mb-10">
            <h2 id="standards-title" className="abh-section-heading text-3xl md:text-4xl mb-3">Our Everyday Toolkit</h2>
            <p className="abh-tagline max-w-md mx-auto text-center">
              Professional accuracy, hand-finished local care — how we actually do the work.
            </p>
            <div className="abh-divider" style={{ maxWidth: "120px" }} />
          </div>
        </ScrollBounce>

        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6" aria-label="Standards">
          {ABOUT_STANDARDS.map((item, index) => {
            return (
              <motion.li
                key={item.id}
                className="group flex h-full flex-col items-center px-2 py-2 text-center"
                style={{ willChange: "transform, opacity" }}
                initial={false}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0, margin: "0px 0px 200px 0px" }}
                transition={{ duration: 0.5, ease: [0.05, 0.7, 0.1, 1], delay: index * 0.1 }}
              >
                <div
                  className="abh-icon-chip abh-about-standard-icon mb-5 flex h-11 w-11 shrink-0 items-center justify-center bg-background transition-colors"
                  aria-hidden="true"
                >
                  {renderIcon(item.iconName, "w-5 h-5")}
                </div>
                <h3 className="abh-card-heading text-base mb-2 text-center">{item.title}</h3>
                <p className="abh-body max-w-xs grow text-center text-sm leading-relaxed">{item.description}</p>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
