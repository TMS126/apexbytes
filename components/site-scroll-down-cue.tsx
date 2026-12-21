// components/site-scroll-down-cue.tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowDown } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

// One fixed fallback control for every route. The in-page editorial cues stay
// where they belong (inside the hero/content), but there is only ever one
// bottom-right scroll-to-bottom button mounted.
export function SiteScrollDownCue() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [bannerActive, setBannerActive] = useState(false)

  useEffect(() => {
    const update = () => {
      const distanceToBottom =
        document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      const homeCue = pathname === "/"
        ? document.querySelector<HTMLElement>(".abh-home-hero__scroll")
        : null
      const homeCueBounds = homeCue?.getBoundingClientRect()
      const homeCueVisible = Boolean(
        homeCueBounds && homeCueBounds.bottom > 0 && homeCueBounds.top < window.innerHeight
      )
      const nextVisible = distanceToBottom > 600 && !homeCueVisible
      const button = buttonRef.current
      if (!nextVisible && button && document.activeElement === button) button.blur()
      setVisible(nextVisible)
    }

    update()
    // The layout persists across route changes and page content can grow after
    // mount (accordions, image previews), so re-measure on the next frame and
    // whenever the document resizes.
    const frame = requestAnimationFrame(update)
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [pathname])

  // The maintenance notice is bottom-fixed and spans most of a phone screen.
  // Track its html class so the fallback control sits above it, not behind it.
  useEffect(() => {
    const sync = () => setBannerActive(document.documentElement.classList.contains("banner-active"))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  // The contact page has a sticky mobile WhatsApp bar; lift the control above
  // it on small screens and return to the normal corner on desktop.
  const bottomClass = bannerActive
    ? pathname === "/contact"
      ? "bottom-[calc(env(safe-area-inset-bottom,0px)+11rem)] md:bottom-6"
      : "bottom-[calc(env(safe-area-inset-bottom,0px)+8.5rem)] md:bottom-6"
    : pathname === "/contact"
      ? "bottom-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] md:bottom-6"
      : "bottom-6"

  // On the quote page (phones) the arrow sat on top of the delete buttons and the
  // quote bar already handles "go down", so hide it there on small screens.
  const hideOnPhone = pathname === "/tools/quote"

  return (
    <button
      ref={buttonRef}
      type="button"
      data-no-lift="true"
      aria-label="Scroll to bottom"
      title="Scroll to bottom"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior })
      }}
      className={cn(
        "abh-fixed-scroll-cue fixed right-4 z-[9991] flex size-11 items-center justify-center rounded-full bg-transparent text-muted-foreground shadow-none transition-[opacity,transform,background-color,color] duration-200 hover:bg-secondary hover:text-foreground motion-reduce:transition-none motion-reduce:transform-none md:right-6",
        bottomClass,
        hideOnPhone && "max-md:hidden",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      )}
    >
      <ArrowDown size={20} weight="bold" aria-hidden="true" />
    </button>
  )
}
