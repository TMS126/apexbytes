"use client"

import { useEffect, useState, type ReactNode } from "react"
import { HOURS } from "@/lib/brand"
import type { HubId } from "@/lib/data"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { isDetFrameworkHub } from "./det-framework"

export { isDetFrameworkHub }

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

export function DetHubAvailabilityNotice({ hubId, children }: { hubId: HubId; children: ReactNode }) {
  const { available, checking, nextChange } = useDetFrameworkHours()
  const isClosed = isDetFrameworkHub(hubId) && !checking && !available

  return (
    <>
      {isClosed && (
        <aside role="status" aria-live="polite" className="abh-layout-container my-5 rounded-lg border border-border/70 bg-muted/35 px-4 py-3 text-sm sm:px-5">
          <p className="font-semibold text-foreground">{`This ${hubId === "eservice" ? "E-Service" : hubId === "tech" ? "Tech" : "Design"} Hub is currently closed · ${nextChange}`}</p>
          <p className="mt-1 text-muted-foreground">You can still browse and use this hub normally. Hours: {HOURS.techDesignEservice.lines.join(" · ")} · {HOURS.techDesignEservice.note}.</p>
        </aside>
      )}
      {children}
    </>
  )
}
