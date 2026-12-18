// components/home-service-marquee.tsx — full file
"use client"

import { Fragment, useState } from "react"
import { Pause, Play } from "@phosphor-icons/react"
import { MARQUEE_ITEMS } from "@/lib/brand"

export function HomeServiceMarquee() {
  const [paused, setPaused] = useState(false)

  return (
    <section
      aria-label="Our services"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="abh-home-marquee relative isolate w-full select-none group/marquee"
    >
      {/* Button sits OUTSIDE the masked track so the edge fade never dims it. */}
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
        aria-label={paused ? "Play scrolling services list" : "Pause scrolling services list"}
        className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {paused ? <Play size={11} weight="fill" aria-hidden="true" /> : <Pause size={11} weight="fill" aria-hidden="true" />}
      </button>
      <div className="w-full overflow-hidden bg-transparent py-5 [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]">
        <div className="flex w-max whitespace-nowrap animate-marquee" style={{ animationPlayState: paused ? "paused" : "running" }}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 ? "true" : undefined}>
              {MARQUEE_ITEMS.map((item, index) => (
                <Fragment key={index}>
                  <span className="inline-flex px-5 font-heading text-lg font-medium uppercase tracking-tight text-foreground transition-opacity duration-300 group-hover/marquee:opacity-70 hover:opacity-100! md:text-2xl">
                    {item}
                  </span>
                  <span className="shrink-0 font-heading text-lg leading-none text-muted-foreground md:text-2xl" aria-hidden="true">/</span>
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
