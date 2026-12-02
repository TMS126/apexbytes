// components/hero-backdrop.tsx  (NEW FILE)
"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

// Sorted by measured brightness: 1,3,5,7,9 are the light scenes; 2,4,6,8,10 the dark ones.
const LIGHT = [1, 3, 5, 7, 9]
const DARK = [2, 4, 6, 8, 10]

const HOLD_MS = 6000 // time between image changes
const FADE_MS = 2200 // crossfade length

const src = (n: number) => `/Hero%20(${n}).webp`

function Stack({ ids, className }: { ids: number[]; className: string }) {
  const [current, setCurrent] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => {
      setCurrent((c) => {
        setPrev(c)
        return (c + 1) % ids.length
      })
    }, HOLD_MS)
    return () => window.clearInterval(id)
  }, [ids.length])

  return (
    <div className={className}>
      {ids.map((n, i) => {
        const visible = i === current || i === prev
        return (
          <Image
            key={n}
            src={src(n)}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            style={{ transitionDuration: `${FADE_MS}ms`, zIndex: i === current ? 2 : 1 }}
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
      <Stack ids={LIGHT} className="absolute inset-0 opacity-[0.14] dark:hidden" />
      <Stack ids={DARK} className="absolute inset-0 hidden opacity-[0.07] dark:block" />
    </>
  )
}
