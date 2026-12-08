// components/share/share-sheet.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { Check, Copy, EnvelopeSimple, FacebookLogo, LinkedinLogo, ShareNetwork, TelegramLogo, TwitterLogo, WhatsappLogo, X } from "@phosphor-icons/react"
import { useFocusTrap } from "@/components/services-page/shared"

// ── Types ──────────────────────────────────────────────────────────────────
export interface ShareSheetProps {
  open: boolean
  onClose: () => void
  url: string
  title: string
  subtitle?: string
  text?: string
}

// ── Client-only helpers (no hydration mismatch) ────────────────────────────
const subscribe = () => () => {}
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false)

// ── Branded share sheet ────────────────────────────────────────────────────
// One share UI for the whole site: gallery cards, gallery viewer, project
// menu and service modal. Portaled to <body> above every modal (z-11500) so
// ScrollBounce stacking contexts and the gallery viewer can never cover it.
export function ShareSheet({ open, onClose, url, title, subtitle, text }: ShareSheetProps) {
  const mounted = useIsClient()
  const [status, setStatus] = useState<"" | "copied" | "failed">("")
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const titleId = useId()

  const href = useMemo(() => {
    if (typeof window === "undefined") return url
    try {
      return new URL(url, window.location.origin).toString()
    } catch {
      return url
    }
  }, [url])
  const message = text ?? `Check out "${title}" from ApexBytesHub`

  // ── Focus trap, Escape, scroll lock ──
  useFocusTrap(open && mounted, panelRef)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      // Capture + stop so an underlying viewer/modal doesn't close too.
      event.stopPropagation()
      onClose()
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const alreadyLocked = root.hasAttribute("data-scroll-locked")
    if (!alreadyLocked) root.setAttribute("data-scroll-locked", "")
    return () => {
      if (!alreadyLocked) root.removeAttribute("data-scroll-locked")
    }
  }, [open])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  // ── Actions ──
  const flash = (next: "copied" | "failed") => {
    setStatus(next)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setStatus(""), 2000)
  }

  const copyLink = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(href)
        flash("copied")
        return
      }
    } catch {
      // Continue to the legacy selection fallback below. Clipboard access is
      // unavailable in some embedded browsers and on non-secure origins.
    }

    const input = inputRef.current
    input?.focus()
    input?.select()
    const copied = typeof document !== "undefined" && typeof document.execCommand === "function"
      ? document.execCommand("copy")
      : false
    flash(copied ? "copied" : "failed")
  }

  const nativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      await copyLink()
      return
    }

    const shareData = { title: `${title} | ApexBytesHub`, text: message, url: href }
    const isDismissal = (error: unknown) => error instanceof DOMException && error.name === "AbortError"

    try {
      await navigator.share(shareData)
      setStatus("")
      onClose()
      return
    } catch (error) {
      // Cancelling the OS sheet is not a failure and should not overwrite the
      // panel state. This is common on iOS Safari and Android Chrome.
      if (isDismissal(error)) return
    }

    // A few implementations reject title/text but accept a URL-only payload.
    try {
      await navigator.share({ url: href })
      setStatus("")
      onClose()
      return
    } catch (error) {
      if (isDismissal(error)) return
    }

    // Desktop browsers, Firefox, older Safari and embedded webviews commonly
    // have no usable native target. Keep the user in this panel and provide a
    // reliable copy fallback instead of showing a misleading hard failure.
    await copyLink()
  }

  if (!open || !mounted) return null

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${message}\n${href}`)}`
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(href)}`
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(href)}`
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(href)}`
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(href)}&text=${encodeURIComponent(message)}`
  const emailHref = `mailto:?subject=${encodeURIComponent(`${title} | ApexBytesHub`)}&body=${encodeURIComponent(`${message}\n\n${href}`)}`
  const rowClass = "abh-share-action grid h-11 w-full min-w-0 grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-2 rounded-full px-3 text-center text-sm font-semibold"
  const closeSheet = () => {
    setStatus("")
    onClose()
  }

  return createPortal(
    // Stops clicks/keys from reaching React ancestors (gallery cards open on click).
    <div
      className="fixed inset-0 z-[11500] flex items-end justify-center sm:items-center"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {/* ── Backdrop ── */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close share panel"
        onClick={closeSheet}
        data-share-backdrop
        className="abh-share-backdrop absolute inset-0 cursor-default bg-black/50 animate-in fade-in duration-150"
      />

      {/* ── Panel ── */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-share-sheet
        className="abh-share-sheet relative w-full max-w-md rounded-t-lg bg-popover p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-popover-foreground shadow-[var(--shadow-card-lift)] animate-in slide-in-from-bottom-4 duration-200 sm:rounded-lg sm:zoom-in-95 motion-reduce:animate-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">ApexBytesHub · Share</p>
            <h2 id={titleId} className="mt-1 truncate text-base font-semibold">{title}</h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={closeSheet}
            aria-label="Close share panel"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* ── Link preview (tap to select) ── */}
        <input
          ref={inputRef}
          readOnly
          value={href}
          aria-label="Link to share"
          onFocus={(event) => event.currentTarget.select()}
          className="mt-4 h-10 w-full truncate rounded-full bg-muted px-4 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {/* ── Channels ── */}
        <div className="mt-3 grid grid-cols-2 items-stretch gap-2">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={closeSheet} className={rowClass}>
            <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
            Share on WhatsApp
          </a>
          <a href={facebookHref} target="_blank" rel="noopener noreferrer" onClick={closeSheet} className={rowClass}>
            <FacebookLogo size={17} weight="fill" aria-hidden="true" />
            Facebook
          </a>
          <a href={twitterHref} target="_blank" rel="noopener noreferrer" onClick={closeSheet} className={rowClass}>
            <TwitterLogo size={17} weight="fill" aria-hidden="true" />
            X / Twitter
          </a>
          <a href={linkedinHref} target="_blank" rel="noopener noreferrer" onClick={closeSheet} className={rowClass}>
            <LinkedinLogo size={17} weight="fill" aria-hidden="true" />
            LinkedIn
          </a>
          <a href={telegramHref} target="_blank" rel="noopener noreferrer" onClick={closeSheet} className={rowClass}>
            <TelegramLogo size={17} weight="fill" aria-hidden="true" />
            Telegram
          </a>
          <a href={emailHref} onClick={closeSheet} className={rowClass}>
            <EnvelopeSimple size={17} aria-hidden="true" />
            Email
          </a>
          <button type="button" onClick={() => void copyLink()} className={rowClass}>
            {status === "copied" ? <Check size={16} weight="bold" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {status === "copied" ? "Copied" : "Copy link"}
          </button>
        </div>

        <button type="button" onClick={() => void nativeShare()} className="abh-share-action abh-share-more-action mx-auto mt-3 inline-flex h-11 min-w-40 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold">
          <ShareNetwork size={16} aria-hidden="true" />
          More
        </button>

        <p role="status" aria-live="polite" className="mt-3 min-h-4 text-center text-xs text-muted-foreground">
          {status === "copied" && "Link copied to your clipboard."}
          {status === "failed" && "Couldn’t complete that action — the link is selected above."}
        </p>
      </div>
    </div>,
    document.body
  )
}
