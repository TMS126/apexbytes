"use client"

import { useEffect } from "react"

type ContactMethod = "whatsapp" | "phone" | "email"

type AnalyticsWindow = Window & {
  gtag?: (command: "event", eventName: string, parameters: Record<string, string>) => void
}

function methodFromElement(element: HTMLElement): ContactMethod | null {
  const explicitMethod = element.dataset.leadMethod?.toLowerCase()
  if (explicitMethod === "whatsapp" || explicitMethod === "phone" || explicitMethod === "email") return explicitMethod

  const href = element.getAttribute("href")?.toLowerCase() ?? ""
  if (href.startsWith("https://wa.me/") || href.startsWith("https://api.whatsapp.com/")) return "whatsapp"
  if (href.startsWith("tel:")) return "phone"
  if (href.startsWith("mailto:")) return "email"
  return null
}

export function LeadIntentTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const action = target.closest<HTMLElement>("a[href], [data-lead-method]")
      if (!action) return

      const method = methodFromElement(action)
      if (!method) return

      const serviceScope = action.closest<HTMLElement>("[data-service-category]")
      const serviceCategory = action.dataset.serviceCategory ?? serviceScope?.dataset.serviceCategory ?? "general"
      const analytics = window as AnalyticsWindow
      analytics.gtag?.("event", "contact_intent", {
        contact_method: method,
        service_category: serviceCategory.slice(0, 80),
        source_page: window.location.pathname,
      })
    }

    document.addEventListener("click", handleClick, true)
    return () => document.removeEventListener("click", handleClick, true)
  }, [])

  return null
}
