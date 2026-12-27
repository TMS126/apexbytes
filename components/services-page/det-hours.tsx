"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { HOURS } from "@/lib/brand"
import { HUBS, type HubId } from "@/lib/data"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"

const DET_HUBS: readonly HubId[] = ["design", "eservice", "tech"]

export function isDetFrameworkHub(hubId: HubId): boolean {
  return DET_HUBS.includes(hubId)
}

export function useDetFrameworkHours() {
  const [status, setStatus] = useState<BusinessStatus | null>(null)

  useEffect(() => {
    const refresh = () => setStatus(getBusinessStatus())
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refresh()
    }

    refresh()
    const intervalId = window.setInterval(refresh, 60_000)
    document.addEventListener("visibilitychange", refreshWhenVisible)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener("visibilitychange", refreshWhenVisible)
    }
  }, [])

  return {
    available: status?.techDesignEservice.open === true,
    checking: status === null,
    nextChange: status?.techDesignEservice.label ?? "Checking current hours…",
  }
}

export function DetHubAccessGate({ hubId, children }: { hubId: HubId; children: ReactNode }) {
  const { available, checking, nextChange } = useDetFrameworkHours()

  if (!isDetFrameworkHub(hubId) || available) return children

  const hub = HUBS[hubId]
  const message = checking ? "Checking current opening status…" : `Closed now · ${nextChange}`

  return (
    <section
      aria-labelledby="det-closed-title"
      className="abh-layout-container flex min-h-[55vh] flex-col items-center justify-center px-5 py-16 text-center"
    >
      <span className="mb-3 inline-flex rounded-full bg-muted px-3 py-1 text-sm font-semibold text-muted-foreground">
        {checking ? "Checking hours" : "Closed"}
      </span>
      <h1 id="det-closed-title" className="abh-page-title mb-3">{hub.title} is unavailable right now</h1>
      <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
        Design, E-Services and Tech access is disabled outside the framework’s opening hours.
      </p>
      <p role="status" aria-live="polite" className="mt-3 font-medium text-foreground">{message}</p>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Hours: {HOURS.techDesignEservice.lines.join(" · ")} · {HOURS.techDesignEservice.note}.
      </p>
      <Link href="/services" className="abh-site-cta-secondary mt-7 inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold">
        Browse available service hubs
      </Link>
    </section>
  )
}
