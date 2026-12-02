// components/hero-backdrop.tsx  (full file)
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

// Sorted by measured brightness: 1,3,5,7,9 are the light scenes; 2,4,6,8,10 the dark ones.
const LIGHT = [1, 3, 5, 7, 9]
const DARK = [2, 4, 6, 8, 10]

const HOLD_MS = 6000 // time between image changes
const FADE_MS = 2200 // crossfade length

const src = (n: number) => `public/herolite(${n}).webp`

function Stack({ ids, className }: { ids: number[]; className: string }) {
  // One state object so current/prev always change together (no setState inside an updater).
  const [pos, setPos] = useState<{ current: number; prev: number | null }>({ current: 0, prev: null })

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => {
      setPos((p) => ({ current: (p.current + 1) % ids.length, prev: p.current }))
    }, HOLD_MS)
    return () => window.clearInterval(id)
  }, [ids.length])

  return (
    <div className={className}>
      {ids.map((n, i) => {
        const visible = i === pos.current || i === pos.prev
        return (
          <Image
            key={n}
            src={src(n)}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            style={{ transitionDuration: `${FADE_MS}ms`, zIndex: i === pos.current ? 2 : 1 }}
            className={`object-cover object-center transition-opacity ease-in-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
          />
        )
      })}
    </div>
  )
}

export function HeroBackdrop() {
  return (
    <>
      <Stack ids={LIGHT} className="absolute inset-0 opacity-[0.34] dark:hidden" />
      <Stack ids={DARK} className="absolute inset-0 hidden opacity-[0.22] dark:block" />
    </>
  )
} 
