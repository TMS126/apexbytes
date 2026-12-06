// components/hero-backdrop.tsx
"use client"

import Image from "next/image"

// Sorted by measured brightness: 1,3,5,7,9 are the light scenes; 2,4,6,8,10 the dark ones.
const LIGHT = [1, 3, 5, 7, 9]
const DARK = [2, 4, 6, 8, 10]

const src = (n: number) => `/hri${n}.webp`

function Stack({ ids, className }: { ids: number[]; className: string }) {
  return (
    <div className={className}>
      <Image
        src={src(ids[0])}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
    </div>
  )
}

export function HeroBackdrop() {
  return (
    <>
      <Stack ids={LIGHT} className="absolute inset-0 opacity-[0.1] dark:hidden" />
      <Stack ids={DARK} className="absolute inset-0 hidden opacity-[0.085] dark:block" />
    </>
  )
}
