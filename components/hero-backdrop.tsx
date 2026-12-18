// components/hero-backdrop.tsx — full file
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { HUB_COLORS } from "@/lib/brand"
import { HUB_ORDER } from "@/components/services-page/lib"
import type { HubId } from "@/lib/data"

const HOLD_MS = 8000
const FADE_MS = 2500
const src = (n: number) => `/hri${n}.webp`

// Each light/dark pair is one scene. Both themes advance from the same state so
// a theme change can never briefly reveal a different hub in the sequence.
const SCENES: Array<{ hub: HubId; light: number; dark: number }> = [
  { hub: HUB_ORDER[0], light: 1, dark: 2 },
  { hub: HUB_ORDER[1], light: 3, dark: 4 },
  { hub: HUB_ORDER[2], light: 5, dark: 6 },
  { hub: HUB_ORDER[3], light: 7, dark: 8 },
  { hub: HUB_ORDER[4], light: 9, dark: 10 },
]

export function HeroBackdrop() {
  const [position, setPosition] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null })

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number | undefined

    const syncMotionPreference = () => {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
      if (motionPreference.matches) return
      timer = window.setInterval(() => {
        setPosition((previous) => ({
          current: (previous.current + 1) % SCENES.length,
          previous: previous.current,
        }))
      }, HOLD_MS)
    }

    syncMotionPreference()
    motionPreference.addEventListener("change", syncMotionPreference)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      motionPreference.removeEventListener("change", syncMotionPreference)
    }
  }, [])

  const activeScene = SCENES[position.current]
  const activeColor = HUB_COLORS[activeScene.hub].primary
  const nextIndex = (position.current + 1) % SCENES.length

  return (
    <div
      className="abh-home-hero__backdrop absolute inset-0"
      data-hero-hub={activeScene.hub}
      style={{ "--hero-hub-color": activeColor } as React.CSSProperties}
    >
      <div className="abh-home-hero__photo-stack absolute inset-0">
        {SCENES.map((scene, index) => {
          const isCurrent = index === position.current
          const isPrevious = index === position.previous
          // Only the scene on screen, the one fading out, and the next one
          // (preloaded at opacity 0) are mounted. The rest cost nothing.
          if (!isCurrent && !isPrevious && index !== nextIndex) return null
          const visible = isCurrent || isPrevious
          return (
            <div
              key={scene.hub}
              className={`absolute inset-0 transition-opacity ease-in-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
              style={{ transitionDuration: `${FADE_MS}ms`, zIndex: isCurrent ? 2 : 1 }}
              aria-hidden={!isCurrent}
            >
              <Image
                src={src(scene.light)}
                alt=""
                fill
                priority={index === 0}
                sizes="(max-width: 760px) 100vw, 50vw"
                className="abh-home-hero__photo-light object-cover"
                style={{ objectPosition: "center" }}
              />
              <Image
                src={src(scene.dark)}
                alt=""
                fill
                sizes="(max-width: 760px) 100vw, 50vw"
                className="abh-home-hero__photo-dark object-cover"
                style={{ objectPosition: "center" }}
              />
            </div>
          )
        })}
      </div>
      <div className="abh-home-hero__hub-glow" aria-hidden="true" />
    </div>
  )
}
