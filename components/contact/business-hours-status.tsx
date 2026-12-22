"use client"

import { useEffect, useState } from "react"
import { HOURS } from "@/lib/brand"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"

type StatusLineProps = {
  label: string
  open: boolean
  nextEvent: string
  holidayNote?: string
}

function StatusLine({ label, open, nextEvent, holidayNote }: StatusLineProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm leading-6">
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${open ? "animate-pulse bg-green-500 motion-reduce:animate-none" : "bg-zinc-400 dark:bg-zinc-500"}`}
        />
        <span className="font-semibold text-foreground">{label}</span>
        <span className={open ? "font-medium text-green-700 dark:text-green-400" : "font-medium text-muted-foreground"}>
          {open ? "Open" : "Closed"}
        </span>
        <span className="text-muted-foreground">· {nextEvent}</span>
      </p>
      {holidayNote && <p className="ml-3.5 text-xs leading-5 text-muted-foreground">{holidayNote}</p>}
    </div>
  )
}

export function BusinessHoursStatus() {
  const [status, setStatus] = useState<BusinessStatus | null>(null)

  useEffect(() => {
    const refresh = () => setStatus(getBusinessStatus())
    refresh()
    const intervalId = window.setInterval(refresh, 60_000)
    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <section aria-labelledby="contact-current-status-heading" className="mt-4 border-t border-border/60 pt-4">
      <h3 id="contact-current-status-heading" className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        Current status
      </h3>
      {status ? (
        <div className="space-y-2.5">
          <StatusLine
            label={HOURS.printAndDoc.label}
            open={status.printAndDoc.open}
            nextEvent={status.printAndDoc.label}
            holidayNote={status.isHoliday && status.holidayName ? `Today is ${status.holidayName} — still open as usual` : undefined}
          />
          <div aria-hidden="true" className="border-t border-border/40" />
          <StatusLine
            label={HOURS.techDesignEservice.label}
            open={status.techDesignEservice.open}
            nextEvent={status.techDesignEservice.label}
          />
        </div>
      ) : (
        <p role="status" className="text-sm text-muted-foreground">Checking current status…</p>
      )}
    </section>
  )
}
