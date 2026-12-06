"use client"

import { useEffect, useState, type CSSProperties } from "react"
import Link from "next/link"
import { HUB_COLORS } from "@/lib/brand"
import { HUBS, type HubId } from "@/lib/data"
import { HUB_ICON } from "@/components/services-page/mobile-hub-card"
import { hubRouteFor } from "@/components/services-page/lib"

const HUB_ORDER: HubId[] = ["print", "doc", "design", "eservice", "tech"]
const HUB_ANGLES = [-90, -18, 54, 126, 198]
const SPOTLIGHT_INTERVAL_MS = 2800

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return reduced
}

export function HeroHubIcons() {
  const [spotlight, setSpotlight] = useState(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setInterval(() => setSpotlight((current) => (current + 1) % HUB_ORDER.length), SPOTLIGHT_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  return (
    <nav className="abh-hero-hubs" aria-label="Explore our service hubs">
      {HUB_ORDER.map((hubId, index) => {
        const Icon = HUB_ICON[hubId]
        const highlighted = index === spotlight
        const angle = (HUB_ANGLES[index] * Math.PI) / 180
        const style = {
          "--hero-hub-x": `${50 + 37 * Math.cos(angle)}%`,
          "--hero-hub-y": `${50 + 36 * Math.sin(angle)}%`,
          "--hero-hub-accent": HUB_COLORS[hubId].primary,
          color: highlighted ? HUB_COLORS[hubId].primary : undefined,
        } as CSSProperties

        return (
          <Link
            key={hubId}
            href={hubRouteFor(hubId)}
            className={`abh-hero-hubs__link${highlighted ? " is-highlighted" : ""}`}
            style={style}
            aria-label={`Explore ${HUBS[hubId].title}`}
            onMouseEnter={() => setSpotlight(index)}
            onFocus={() => setSpotlight(index)}
          >
            <Icon size={34} weight="regular" aria-hidden="true" />
          </Link>
        )
      })}
    </nav>
  )
}
