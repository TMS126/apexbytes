// components/services-page/service-detail-modal/TurnstileWidget.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import Script from "next/script"
import { useCallback, useEffect, useRef, useState } from "react"
import { ShieldCheck, WarningCircle } from "@phosphor-icons/react"

// ── Cloudflare Turnstile typings ───────────────────────────────────────────
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          action: string
          theme: "light" | "dark" | "auto"
          size: "normal" | "flexible" | "compact"
          appearance: "always" | "execute" | "interaction-only"
          language: string
          retry: "auto" | "never"
          "refresh-expired": "auto" | "manual" | "never"
          callback: (token: string) => void
          "expired-callback": () => void
          "timeout-callback": () => void
          "error-callback": () => void
        }
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId: string) => void
    }
  }
}

type TurnstileWidgetProps = {
  siteKey: string
  theme: "light" | "dark"
  resetKey: number
  onToken: (token: string | null) => void
}

type CheckStatus = "checking" | "verified" | "error"

const STATUS_LABEL: Record<CheckStatus, string> = {
  checking: "Checking…",
  verified: "Verified",
  error: "Check failed — retrying",
}

// ── Branded verification shell ─────────────────────────────────────────────
// Cloudflare's iframe can't be restyled (cross-origin), so the site wraps it:
// theme-matched, full width ("flexible"), 14px radius, ApexBytesHub label and a
// live status line. The Cloudflare check itself is untouched.
export function TurnstileWidget({ siteKey, theme, resetKey, onToken }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)
  const renderedForTheme = useRef<string | null>(null)
  const [status, setStatus] = useState<CheckStatus>("checking")

  const report = useCallback((token: string | null, next: CheckStatus) => {
    setStatus(next)
    onToken(token)
  }, [onToken])

  // ── Render / re-render on theme or script load ──
  useEffect(() => {
    const render = () => {
      if (!window.turnstile || !containerRef.current) return

      if (widgetIdRef.current) window.turnstile.remove(widgetIdRef.current)
      containerRef.current.replaceChildren()
      report(null, "checking")
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action: "document_upload",
        theme,
        size: "flexible",
        appearance: "always",
        language: "auto",
        retry: "auto",
        "refresh-expired": "auto",
        callback: (token) => report(token, "verified"),
        "expired-callback": () => report(null, "checking"),
        "timeout-callback": () => report(null, "checking"),
        "error-callback": () => report(null, "error"),
      })
      renderedForTheme.current = theme
    }

    if (window.turnstile && renderedForTheme.current !== theme) render()
    window.addEventListener("turnstile-ready", render)
    return () => window.removeEventListener("turnstile-ready", render)
  }, [report, siteKey, theme])

  // ── Parent-triggered reset (after an upload) ──
  useEffect(() => {
    if (widgetIdRef.current && window.turnstile) {
      report(null, "checking")
      window.turnstile.reset(widgetIdRef.current)
    }
  }, [report, resetKey])

  // ── AUDIT FIX: remove the widget on unmount (it leaked when the modal closed) ──
  useEffect(() => {
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = null
        renderedForTheme.current = null
      }
    }
  }, [])

  const StatusIcon = status === "error" ? WarningCircle : ShieldCheck

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => window.dispatchEvent(new Event("turnstile-ready"))}
      />
      <div
        role="group"
        aria-label="Upload security check"
        data-status={status}
        className="overflow-hidden rounded-[14px] bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]"
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <StatusIcon size={14} weight={status === "verified" ? "fill" : "bold"} aria-hidden="true" />
            ApexBytesHub · Quick check
          </p>
          <span
            role="status"
            aria-live="polite"
            className={`text-xs font-medium ${status === "error" ? "text-destructive" : status === "verified" ? "text-foreground" : "text-muted-foreground"}`}
          >
            {STATUS_LABEL[status]}
          </span>
        </div>
        <div ref={containerRef} className="flex min-h-[65px] justify-center px-2 py-2" />
        <p className="px-4 pb-3 text-center text-[0.68rem] text-muted-foreground">
          Protected by Cloudflare · keeps spam out of our uploads
        </p>
      </div>
    </>
  )
} 
