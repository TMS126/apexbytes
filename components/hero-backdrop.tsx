// components/hero-backdrop.tsx
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

// Sorted by measured brightness: 1,3,5,7,9 are the light scenes; 2,4,6,8,10 the dark ones.
const LIGHT = [1, 3, 5, 7, 9]
const DARK = [2, 4, 6, 8, 10]

const HOLD_MS = 8000
const FADE_MS = 2500
const src = (n: number) => `/hri${n}.webp`

function Stack({ ids, className }: { ids: number[]; className: string }) {
  const [pos, setPos] = useState<{ current: number; prev: number | null }>({ current: 0, prev: null })

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number | undefined

    const syncMotionPreference = () => {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
      if (motionPreference.matches) return
      timer = window.setInterval(() => {
        setPos((previous) => ({ current: (previous.current + 1) % ids.length, prev: previous.current }))
      }, HOLD_MS)
    }

    syncMotionPreference()
    motionPreference.addEventListener("change", syncMotionPreference)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      motionPreference.removeEventListener("change", syncMotionPreference)
    }
  }, [ids.length])

  return (
    <div className={className}>
      {ids.map((imageId, index) => {
        const visible = index === pos.current || index === pos.prev
        return (
          <Image
            key={imageId}
            src={src(imageId)}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            style={{
              transitionDuration: `${FADE_MS}ms`,
              zIndex: index === pos.current ? 2 : 1,
              objectPosition: "58% center",
            }}
            className={`object-cover transition-opacity ease-in-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
          />
        )
      })}
    </div>
  )
}

export function HeroBackdrop() {
  return (
    <>
      <Stack ids={LIGHT} className="abh-home-hero__photo-stack absolute inset-0 dark:hidden" />
      <Stack ids={DARK} className="abh-home-hero__photo-stack absolute inset-0 hidden dark:block" />
    </>
  )
}
