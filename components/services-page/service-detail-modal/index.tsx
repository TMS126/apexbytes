/* components/services-page/service-detail-modal/index.tsx — PART 1 OF 2 — paste this, then Part 2, back-to-back into one file */
"use client"

import { useState, useEffect, useLayoutEffect, useRef, useCallback, type ChangeEvent, type TouchEvent } from "react"
import { X, Clock, Lightbulb, WarningCircle } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { HUB_COLORS, HubKey, BIZ, BRAND, waLink } from "@/lib/brand"
import { HUBS } from "@/lib/data"
import { useFocusTrap, HubIcon } from "../shared"
import {
  SelectedService, naturalServiceLabel, formatAcceptHint,
  HUB_ACCEPT, MAX_UPLOAD_MB, ALLOWED_UPLOAD_MIME_TYPES, trackEvent, serviceRouteFor,
  hasAllowedUploadExtension,
} from "../lib"
import { getCartQtyForItem, getEffectiveRate, getBulkHint, parsePrice, itemHasBulk } from "@/components/quote-calculator/lib"
import { UploadButton, UploadStatus } from "./UploadControl"
import { QuoteControl } from "./QuoteControl"
import { BulkHint } from "./BulkHint"
import { TipsModal } from "./TipsModal"
import { TurnstileWidget } from "./TurnstileWidget"
import { getServiceTips } from "./fallback-tips"
import { ServiceSharePanel } from "./ServiceSharePanel"
import { createUploadRequestLifecycle, isUploadRequestCurrent } from "./upload-request-lifecycle"

// ── Layout constants ──
const HEADER_GRID = "grid grid-cols-[36px_1fr_36px] gap-2"
const SWIPE_MIN_DX = 48
const SWIPE_DOMINANCE = 1.4
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

const ICON_BTN_FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-modal)] focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-500"

// NEW — the footer notice below only concerns "NSFAS Application" (the
// item about submitting a NEW application). Deliberately NOT matched
// against other NSFAS items in the same section (Status Check, Banking
// Update, Appeal) since those stay relevant/actionable regardless of
// whether the application window is currently open. Kept as a
// component-level check rather than a lib/data field, per instruction
// not to touch that file.
//
// Self-updating date window instead of a static "closed" flag, so this
// doesn't go stale again on its own the way the previous hardcoded
// notice did. The NSFAS 2027 main cycle: opened 18 Sept 2026, closes
// 31 Oct 2026 (govt launch advisory + nsfas.org.za, confirmed via
// @myNSFAS as of 27 Sept 2026 with no change posted). While today
// falls inside that window, no notice renders at all — nothing to warn
// about. Once the window has passed, the closed-notice text renders
// automatically without needing another manual edit. If NSFAS extends
// or changes the 31 Oct closing date, update NSFAS_2027_CLOSE below
// (re-verify against nsfas.org.za / @myNSFAS before changing).
const NSFAS_APPLICATION_ITEM = "NSFAS Application"
const NSFAS_2027_OPEN_FROM = new Date("2026-09-18T00:00:00+02:00")
const NSFAS_2027_CLOSE = new Date("2026-10-31T23:59:59+02:00")
const NSFAS_CLOSED_NOTICE_TEXT =
  "NSFAS 2027 applications are currently closed — the main cycle ran 18 September to 31 October 2026. We can still help you prepare your documents ahead of the next opening, or assist with other NSFAS services like status checks and appeals."

function getNsfasWindowStatus(now: Date): "not-yet-open" | "open" | "closed" {
  if (now < NSFAS_2027_OPEN_FROM) return "not-yet-open"
  if (now <= NSFAS_2027_CLOSE) return "open"
  return "closed"
}

type Tab = "bring" | "about"

export function ServiceDetailModal({ svc, onClose }: { svc: SelectedService | null; onClose: () => void }) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const serviceKey = svc ? JSON.stringify([svc.hubId, svc.sectionTitle, svc.name]) : null
  const activeServiceKeyRef = useRef(serviceKey)
  const uploadLifecycleRef = useRef(createUploadRequestLifecycle())

  useLayoutEffect(() => {
    activeServiceKeyRef.current = serviceKey
  }, [serviceKey])

  const [tab, setTab] = useState<Tab>("bring")
  const [tipsOpen, setTipsOpen] = useState(false)

  const [file, setFile] = useState<File | null>(null)
  const [uploadPhase, setUploadPhase] = useState<"idle" | "uploading" | "done" | "error">("idle")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadReference, setUploadReference] = useState<{ id: string; serviceKey: string } | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [uploadErr, setUploadErr] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [tipsCopied, setTipsCopied] = useState(false)
  const [quoteQty, setQuoteQty] = useState(0)

  const fileRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const uploadLifecycle = uploadLifecycleRef.current
    const frame = requestAnimationFrame(() => {
      setTab("bring")
      setTipsOpen(false)
      setFile(null)
      setUploadReference(null)
      setTurnstileToken(null)
      setTurnstileResetKey((value) => value + 1)
      setUploadPhase("idle")
      setUploadErr(null)
      setUploadProgress(0)
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev)
        return null
      })
      if (svc) setQuoteQty(getCartQtyForItem(`${svc.hubId}-${svc.sectionTitle}-${svc.name}`))
    })
    if (fileRef.current) fileRef.current.value = ""
    return () => {
      cancelAnimationFrame(frame)
      uploadLifecycle.cancel()
    }
  }, [svc])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  useFocusTrap(!!svc, containerRef)

  const closeModal = useCallback(() => {
    uploadLifecycleRef.current.cancel()
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!svc) return
    const html = document.documentElement
    const previous = html.getAttribute("data-scroll-locked")
    html.setAttribute("data-scroll-locked", "true")
    return () => {
      if (previous === null) html.removeAttribute("data-scroll-locked")
      else html.setAttribute("data-scroll-locked", previous)
    }
  }, [svc])

  useEffect(() => {
    if (!svc) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (tipsOpen) return
      closeModal()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [svc, tipsOpen, closeModal])

  const doUpload = (f: File, verificationToken: string) => {
    const requestServiceKey = activeServiceKeyRef.current
    if (!requestServiceKey) return
    const requestId = uploadLifecycleRef.current.begin()
    const isCurrentRequest = () => isUploadRequestCurrent(
      uploadLifecycleRef.current.isCurrent(requestId),
      requestServiceKey,
      activeServiceKeyRef.current,
    )
    setUploadPhase("uploading")
    setUploadProgress(0)
    const fd = new FormData()
    fd.append("file", f)
    fd.append("turnstileToken", verificationToken)
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/upload")
    xhr.upload.onprogress = (e) => {
      if (isCurrentRequest() && e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (!isCurrentRequest()) return
      uploadLifecycleRef.current.finish(requestId)
      try {
        const data = JSON.parse(xhr.responseText)
        if (xhr.status < 200 || xhr.status >= 300) throw new Error(data?.error || `HTTP ${xhr.status}`)
        if (!data.upload_id) throw new Error("No upload reference returned")
        setUploadReference({ id: data.upload_id, serviceKey: requestServiceKey })
        setTurnstileToken(null)
        setTurnstileResetKey((value) => value + 1)
        setUploadPhase("done")
      } catch (err) {
        setUploadErr(`Upload failed: ${err instanceof Error ? err.message : "Unknown error"}`)
        setUploadPhase("error")
      }
    }
    xhr.onerror = () => {
      if (!isCurrentRequest()) return
      uploadLifecycleRef.current.finish(requestId)
      setUploadErr("Upload failed: network error")
      setUploadPhase("error")
    }
    xhr.onabort = () => {
      if (!isCurrentRequest()) return
      uploadLifecycleRef.current.finish(requestId)
      setUploadErr("Upload canceled. Please try again.")
      setUploadPhase("error")
    }
    if (!uploadLifecycleRef.current.attach(requestId, xhr)) return
    xhr.send(fd)
  }

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const genericMime = !f.type || f.type === "application/octet-stream"
    if (!ALLOWED_UPLOAD_MIME_TYPES.has(f.type) && !(genericMime && hasAllowedUploadExtension(f.name))) {
      setUploadErr("Only PDF, JPG, PNG, WEBP, DOC, and DOCX files are accepted.")
      setUploadPhase("error")
      return
    }
    if (f.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setUploadErr(`File too large — please keep it under ${MAX_UPLOAD_MB}MB.`)
      setUploadPhase("error")
      return
    }
    if (!turnstileToken) {
      setUploadErr("Finish the quick verification above, then choose your file.")
      setUploadPhase("error")
      return
    }
    setFile(f)
    setUploadErr(null)
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    if (f.type.startsWith("image/")) setPreviewUrl(URL.createObjectURL(f))
    doUpload(f, turnstileToken)
  }

  const clearFile = () => {
    uploadLifecycleRef.current.cancel()
    setFile(null)
    setUploadReference(null)
    setTurnstileToken(null)
    setTurnstileResetKey((value) => value + 1)
    setUploadPhase("idle")
    setUploadErr(null)
    setUploadProgress(0)
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    if (fileRef.current) fileRef.current.value = ""
  }

  if (!svc) return null

  const colors = HUB_COLORS[svc.hubId as HubKey]
  const accent = isDark ? colors.accentDark : colors.accentLight
  const hubTitle = HUBS[svc.hubId]?.title || svc.sectionTitle
  const naturalLabel = naturalServiceLabel(svc.name, svc.sectionTitle)
  const acceptHint = formatAcceptHint(HUB_ACCEPT[svc.hubId])
  const itemId = `${svc.hubId}-${svc.sectionTitle}-${svc.name}`
  const hasBulk = itemHasBulk(svc.hubId, svc.sectionTitle, svc.name)

  const { tips, isGeneric } = getServiceTips(svc.hubId, svc.sectionTitle, svc.name, svc.tips)
  const tabs: Tab[] = ["bring", "about"]
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, current: Tab) => {
    const index = tabs.indexOf(current)
    const nextIndex = event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
      : event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
      : -1
    if (nextIndex < 0) return
    event.preventDefault()
    const next = tabs[nextIndex]
    setTab(next)
    document.getElementById(`svc-tab-${next}`)?.focus()
  }

  const { amount: baseUnitPrice, unit: priceUnit } = parsePrice(svc.price)
  const effectiveQty = Math.max(quoteQty, 1)
  const effRate = getEffectiveRate(itemId, svc.name, effectiveQty, baseUnitPrice)
  const isBulkDiscount = effRate < baseUnitPrice
  const bulkHint = getBulkHint(itemId, svc.name, effectiveQty, effRate, baseUnitPrice)

  const shareUrl = typeof window !== "undefined"
    ? new URL(serviceRouteFor(svc.hubId, svc.sectionTitle, svc.name), window.location.origin).toString()
    : ""

  const handleCopyTips = async () => {
    if (!tips.length) return
    const text = tips.map((t) => `• ${t}`).join("\n")
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text)
        setTipsCopied(true)
        setTimeout(() => setTipsCopied(false), 2000)
      } catch {}
    }
  }

  const handleAddToQuote = () => {
    window.dispatchEvent(
      new CustomEvent("abh:add-to-quote", { detail: { hubId: svc.hubId, sectionTitle: svc.sectionTitle, name: svc.name, price: svc.price } })
    )
    trackEvent("add_to_quote", { hub_id: svc.hubId, service_name: svc.name, section_title: svc.sectionTitle, price: svc.price })
    setQuoteQty((prev) => prev + 1)
  }

  const handleStepQty = (delta: number) => {
    const nextQty = Math.max(0, quoteQty + delta)
    window.dispatchEvent(new CustomEvent("abh:step-quote-qty", { detail: { id: itemId, delta } }))
    setQuoteQty(nextQty)
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0]
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < SWIPE_MIN_DX || Math.abs(dx) < Math.abs(dy) * SWIPE_DOMINANCE) return
    const idx = tabs.indexOf(tab)
    if (dx < 0 && idx < tabs.length - 1) setTab(tabs[idx + 1])
    else if (dx > 0 && idx > 0) setTab(tabs[idx - 1])
  }

  const currentUploadReference = uploadReference?.serviceKey === serviceKey ? uploadReference.id : null
  const waMessage = currentUploadReference
    ? `Hi ${BIZ.name}, I'd like to request ${naturalLabel} (${hubTitle}). Price shown: ${svc.price}. My secure upload reference: ${currentUploadReference}`
    : `Hi ${BIZ.name}, I'd like to request ${naturalLabel} (${hubTitle}). Price shown: ${svc.price}. Can you assist?`
  const requestLabel = /printing services?/i.test(naturalLabel)
    ? `Request a Quote for ${naturalLabel.replace(/\s+services?$/i, "")}`
    : /tech support/i.test(naturalLabel)
      ? "Request Tech Support"
      : /design/i.test(naturalLabel)
        ? "Book Design Help"
        : `Request ${naturalLabel}`

  const requirements = svc.requirements?.length ? svc.requirements : ["Just bring your file, document or USB — we'll take care of the rest."]
  const desc = svc.desc?.trim() || null
  const inQuote = quoteQty > 0
  const neutralIconColor = isDark ? "#e4e4e7" : "#3f3f46"
  const showNsfasClosedNotice =
    svc.name === NSFAS_APPLICATION_ITEM && getNsfasWindowStatus(new Date()) === "closed"
  /* components/services-page/service-detail-modal/index.tsx — PART 2 OF 2 — continues directly from Part 1, same file */
  return (
    <div className="fixed inset-0 z-[11000] flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8  md:px-8" role="presentation">

      <div
        ref={containerRef}
        tabIndex={-1}
        data-hub={svc.hubId}
        role="dialog"
        aria-modal="true"
              aria-label={naturalLabel}
        className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-lg border border-border bg-[var(--surface-modal)] outline-none animate-in fade-in duration-150 md:max-w-2xl md:max-h-[86vh]"
        style={{ boxShadow: "var(--shadow-modal)" }}
      >

        {/* ══════════════════ TOP-RIGHT ICON STACK ══════════════════ */}
        <div
          className={cn(
            "absolute right-5 z-20 flex flex-col items-center gap-1.5",
            "top-5"
          )}
        >
          <button
            type="button"
            onClick={() => setTipsOpen(true)}
            aria-label="View helpful tips"
            title="View helpful tips"
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground dark:text-muted-foreground hover:text-muted-foreground dark:hover:text-muted-foreground hover:bg-muted dark:hover:bg-secondary transition-colors duration-150 active:scale-95",
              ICON_BTN_FOCUS
            )}
          >
            <Lightbulb size={18} weight="fill" aria-hidden="true" />
          </button>

          <ServiceSharePanel serviceName={naturalLabel} price={svc.price} shareUrl={shareUrl} />

          <button
            type="button"
            onClick={closeModal}
            aria-label="Close"
            title="Close service details"
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center bg-muted dark:bg-secondary text-muted-foreground dark:text-muted-foreground hover:text-foreground dark:hover:text-foreground transition-colors duration-150 active:scale-95",
              ICON_BTN_FOCUS
            )}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* ══════════════════ HEADER ══════════════════ */}
        <div className="shrink-0 px-6 pb-4 pt-5">
          <div className={cn(HEADER_GRID, "items-start mb-2")}>
            <div aria-hidden="true" />
            <div className="min-w-0 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1.5">
                <HubIcon id={svc.hubId} size={11} color={accent} />
                <span className="text-[0.72rem] font-medium uppercase tracking-widest" style={{ color: accent }}>{hubTitle}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <h3 className="abh-card-heading text-[1.28rem] leading-tight">{naturalLabel}</h3>
                {hasBulk && <span className="abh-bulk-label inline-flex h-[19px] shrink-0 items-center rounded-lg px-2 text-[0.58rem] font-semibold uppercase tracking-wide">Bulk</span>}
              </div>
            </div>
            <div aria-hidden="true" />
          </div>

          <div className="h-px bg-muted dark:bg-secondary mb-4" />

          <div className={cn(HEADER_GRID, "items-start")}>
            <div aria-hidden="true" />
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-5xl font-medium tracking-tighter" style={{ color: accent }}>{svc.price}</span>
              {svc.turnaround && (
                <span
                  className="flex items-center gap-2 text-base font-medium pb-0.5 border-b"
                  style={{ color: accent, borderColor: `color-mix(in srgb, ${accent} 31%, transparent)` }}
                >
                  <Clock size={16} weight="bold" aria-hidden="true" />
                  {svc.turnaround}
                </span>
              )}
            </div>
            <div aria-hidden="true" />
          </div>
        </div>

        {/* ══════════════════ TABS ("Needs" / "Description") ══════════════════ */}
        <div className="shrink-0 px-6 pt-1">
          <div className={cn(HEADER_GRID, "items-center")}>
            <div aria-hidden="true" />
            <div role="tablist" aria-label="Service info sections" className="flex items-center justify-center gap-2">
              {tabs.map((t) => {
                const isActive = tab === t
                const label = t === "bring" ? "Needs" : "Description"
                return (
                  <button
                    key={t}
                    id={`svc-tab-${t}`}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    aria-controls={`svc-tabpanel-${t}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setTab(t)}
                    onKeyDown={(event) => handleTabKeyDown(event, t)}
                    data-keep-border
                    className="abh-filter-control min-w-[6.5rem] shrink-0 focus:outline-none"
                    style={{ ["--abh-filter-accent" as string]: accent }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <div aria-hidden="true" />
          </div>
        </div>

        {/* ══════════════════ TAB CONTENT ══════════════════ */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 min-h-0 text-center"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {tab === "bring" && (
            <div
              id="svc-tabpanel-bring"
              role="tabpanel"
              aria-labelledby="svc-tab-bring"
              className="animate-in fade-in duration-150 flex flex-col items-center w-full"
            >
              <ol className="w-full list-none">
                {requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3 py-2 text-left">
                    <span className="shrink-0 mt-1 text-muted-foreground" aria-hidden="true">
                      <WarningCircle size={13} weight="fill" />
                    </span>
                    <span className="abh-body text-base leading-relaxed">{req}</span>
                  </li>
                ))}
              </ol>
              <p className="abh-muted text-base mt-4 text-center">Not sure? Don&apos;t worry — just WhatsApp us first and we&apos;ll guide you step by step.</p>
            </div>
          )}
          {tab === "about" && (
            <div
              id="svc-tabpanel-about"
              role="tabpanel"
              aria-labelledby="svc-tab-about"
              className="animate-in fade-in duration-150"
            >
              {desc ? <p className="abh-body text-base">{desc}</p> : <p className="abh-muted text-base">No description available for this service yet.</p>}
              <p className="abh-muted mt-5">
                Have questions? Switch to the <span className="font-medium" style={{ color: accent }}>Needs</span> tab or chat with us directly.
              </p>
            </div>
          )}
        </div>

        {/* ══════════════════ FOOTER ══════════════════ */}
        <div className="shrink-0 space-y-2 border-t border-border/70 px-5 pb-4 pt-2.5 dark:border-border/70">
          <input ref={fileRef} type="file" accept={HUB_ACCEPT[svc.hubId]} onChange={handleFilePick} className="hidden" />

          {TURNSTILE_SITE_KEY ? (
            <TurnstileWidget
              siteKey={TURNSTILE_SITE_KEY}
              theme={isDark ? "dark" : "light"}
              resetKey={turnstileResetKey}
              onToken={setTurnstileToken}
            />
          ) : (
            <p className="abh-muted text-xs text-center">Document upload is temporarily unavailable.</p>
          )}

          <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2">
            <UploadButton
              phase={uploadPhase}
              accent={accent}
              onClick={() => {
                if (!TURNSTILE_SITE_KEY) {
                  setUploadErr("Document upload is temporarily unavailable.")
                  setUploadPhase("error")
                  return
                }
                if (!turnstileToken) {
                  setUploadErr("Finish the quick verification above, then choose your file.")
                  setUploadPhase("error")
                  return
                }
                fileRef.current?.click()
              }}
            />
            <div className="abh-divider-vertical" aria-hidden="true" />
            <QuoteControl
              inQuote={inQuote}
              quoteQty={quoteQty}
              accent={accent}
              neutralIconColor={neutralIconColor}
              onAdd={handleAddToQuote}
              onStep={handleStepQty}
            />
          </div>

          {bulkHint && (
            <BulkHint
              hint={bulkHint}
              isDiscount={isBulkDiscount}
              baseUnitPrice={baseUnitPrice}
              effRate={effRate}
              priceUnit={priceUnit}
            />
          )}

          <UploadStatus
            phase={uploadPhase}
            file={file}
            uploadErr={uploadErr}
            uploadProgress={uploadProgress}
            previewUrl={previewUrl}
            accent={accent}
            acceptHint={acceptHint}
            onClear={clearFile}
            onRetry={() => { setUploadPhase("idle"); setUploadErr(null); fileRef.current?.click() }}
          />

          {svc.notice && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg px-3.5 py-3"
              style={{ backgroundColor: `color-mix(in srgb, ${BRAND.orange} 7%, transparent)` }}
            >
              <WarningCircle size={16} weight="fill" className="mt-0.5 shrink-0" style={{ color: BRAND.orange }} aria-hidden="true" />
              <p className="text-[0.82rem] leading-relaxed" style={{ color: BRAND.orange }}>{svc.notice}</p>
            </div>
          )}

          {/* NEW — NSFAS application-window closure notice. Only renders
              for the "NSFAS Application" item, and only once the
              self-updating date window says the cycle is closed — see
              showNsfasClosedNotice / getNsfasWindowStatus in Part 1.
              Silent (no notice at all) while the window is open or not
              yet open. Styled to match the existing warning-notice
              visual language (BRAND.orange + WarningCircle) already
              used by NoticeModal elsewhere in this file, for visual
              consistency. */}
          {showNsfasClosedNotice && (
            <div
              className="flex items-start gap-2.5 px-3.5 py-3 rounded-lg"
              style={{ backgroundColor: `color-mix(in srgb, ${BRAND.orange} 7%, transparent)` }}
            >
              <WarningCircle size={16} weight="fill" className="shrink-0 mt-0.5" style={{ color: BRAND.orange }} aria-hidden="true" />
              <p className="text-[0.82rem] leading-relaxed" style={{ color: BRAND.orange }}>{NSFAS_CLOSED_NOTICE_TEXT}</p>
            </div>
          )}

          <div className="h-px bg-[var(--line-rule-soft)]" />

          {/* CTA — was text-white on the #25D366 fill; switched to dark
              text (zinc-900) per request. Fill unchanged. */}
          <a
            href={waLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("request_whatsapp", { hub_id: svc.hubId, service_name: svc.name, section_title: svc.sectionTitle, price: svc.price, had_file_attached: currentUploadReference !== null })}
            className={cn(
              "abh-wa-btn flex items-center justify-center gap-2 w-full px-4 py-2.5 font-medium text-sm text-center",
              ICON_BTN_FOCUS
            )}
          >
            {requestLabel}
          </a>
        </div>
      </div>

      <TipsModal
        open={tipsOpen}
        onClose={() => setTipsOpen(false)}
        tips={tips}
        isGeneric={isGeneric}
        accent={accent}
        copied={tipsCopied}
        onCopy={handleCopyTips}
        hubTitle={hubTitle}
      />

    </div>
  )
        }
