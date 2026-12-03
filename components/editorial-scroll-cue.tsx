"use client"

import { ArrowDown } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

export function EditorialScrollCue({ className }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Scroll down"
      className={cn("abh-editorial-scroll-cue mx-auto mt-8 flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground", className)}
      onClick={() => window.scrollBy({ top: Math.max(window.innerHeight * 0.78, 480), behavior: "smooth" })}
    >
      <ArrowDown size={16} aria-hidden="true" />
    </button>
  )
}
