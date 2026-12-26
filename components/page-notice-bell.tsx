// components/page-notice-bell.tsx
"use client"

// ─── IMPORTS ───────────────────────────────────────────────────────────────
import { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useMounted } from "@/hooks/use-mounted"
import { Buildings, ChatCircleText, Image as ImageIcon, Lightning, Megaphone, SealPercent } from "@phosphor-icons/react"
import { TOKEN } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { AnnouncementIconChip } from "@/components/announcement-icon-chip"
import { HOME_NOTICES, OFFICIAL_NOTICES } from "@/lib/home-notices"

// ─── TYPES ─────────────────────────────────────────────────────────────────
export type NoticeVariant = "success" | "info" | "warning" | "error"
export type NoticePage = "home" | "services" | "gallery" | "contact" | "about" | "pricing"

export interface HomeNotice {
  id: string
  variant: NoticeVariant
  Icon: React.ElementType
  header: string
  body: string
  category?: string
  sourceLabel?: string
  sourceUrl?: string
  relatedSources?: { label: string; url: string; date?: string }[]
  date?: string
  closingDate?: string
  expiresAt?: string
}

type EserviceBellUpdatePayload = {
  id: string
  header: string
  body: string
  sourceLabel: string
  sourceUrl: string
  createdAt: string
  category?: string
}

// ─── LOOKUP TABLES ─────────────────────────────────────────────────────────
const VARIANT_TEXT: Record<NoticeVariant, string> = {
  success: TOKEN.greenText,
  info: TOKEN.blueText,
  warning: TOKEN.orangeText,
  error: TOKEN.errorText,
}

const VARIANT_LABEL: Record<NoticeVariant, string> = {
  success: "Good news",
  info: "Information",
  warning: "Important",
  error: "Action needed",
}

const PAGE_LABEL: Record<NoticePage, string> = {
  home: "Home",
  services: "Services",
  gallery: "Gallery",
  contact: "Contact",
  about: "About",
  pricing: "Pricing",
}

// Survives client-side route changes in this tab, but not a full page refresh.
// That is deliberate: a dismissed bell should stay gone when someone browses
// away and back, yet a refresh starts the page clean. Dismissing never
// navigates anywhere.
const dismissedByPage = new Map<NoticePage, Set<string>>()

function focusMainContent() {
  const main = document.getElementById("main-content")
  if (!main) return
  if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1")
  main.focus({ preventScroll: true })
}

// ─── PER-PAGE NOTICE CONTENT ───────────────────────────────────────────────
const PAGE_NOTICES: Record<Exclude<NoticePage, "home">, HomeNotice[]> = {
  services: [
    ...OFFICIAL_NOTICES,
    {
      id: "services-bulk-deals",
      variant: "info",
      Icon: SealPercent,
      category: "Bulk Deals",
      header: "Bulk service markers",
      body: "Look for the Bulk pricing ribbon on a hub or the Bulk tag on a service to see when a quantity-based option is available.",
    },
  ],
  gallery: [{
    id: "portfolio-context",
    variant: "info",
    Icon: ImageIcon,
    category: "Portfolio",
    header: "Examples of our work",
    body: "This gallery brings together client work, samples, and practice projects to show the kinds of design and print work we can help with.",
  }, {
    id: "gallery-photo-note",
    variant: "info",
    Icon: ImageIcon,
    category: "Photography",
    header: "How to read this gallery",
    body: "Some images are representative examples rather than photos of finished client work. Each project is labelled Real Client Work, Representative Example or Practice Project so you know what you are looking at.",
  }],
  contact: [{
    id: "contact-before-visit",
    variant: "info",
    Icon: ChatCircleText,
    category: "Before you visit",
    header: "Check availability",
    body: "If you’re planning a visit or need a specific service, message us first so we can confirm the right team is available.",
  }],
  about: [{
    id: "about-local-business",
    variant: "info",
    Icon: Buildings,
    category: "About ApexBytesHub",
    header: "Local, practical support",
    body: "ApexBytesHub brings print, document, design, e-service and tech support together for the Kgotsong community in Bothaville.",
  }],
  pricing: [
    {
      id: "pricing-rush-fee",
      variant: "warning",
      Icon: Lightning,
      category: "Rush Fee",
      header: "Check turnaround early",
      body: "If you have a deadline, ask about the Rush 30-Minutes add-on when you request a quote so we can confirm it fits the current queue.",
    },
  ],
}

// ─── NOTICE CARD ───────────────────────────────────────────────────────────
function NoticeCard({ notice, onDismiss }: { notice: HomeNotice; onDismiss: (id: string) => void }) {
  const color = VARIANT_TEXT[notice.variant]
  return (
    <article className="abh-bordered-card px-4 py-3.5">
      <div className="flex items-start gap-3">
        <notice.Icon size={19} weight="bold" className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em]" style={{ color }}>
            {notice.header}
          </h3>
          {notice.date && <p className="text-sm font-medium text-muted-foreground">{notice.date}</p>}
          {/* Closing date: content-width pill that wraps safely for long dates.
              Colours live in globals.css (.abh-closing-chip). tabIndex lets
              keyboard users reach the same hover/focus state. */}
          {notice.closingDate && (
            <span
              tabIndex={0}
              className="abh-closing-chip mt-1 inline-flex w-fit max-w-full rounded-lg px-2.5 py-1 text-xs font-semibold leading-snug break-words"
            >
              Closes {notice.closingDate}
            </span>
          )}
          <p className="text-sm leading-relaxed text-foreground/90">{notice.body}</p>
          {notice.sourceUrl && notice.sourceLabel && (
            <a
              href={notice.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 w-fit text-sm text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground"
            >
              Source: {notice.sourceLabel}
            </a>
          )}
          {notice.relatedSources?.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 w-fit text-sm text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground"
            >
              Source: {source.label}{source.date ? ` (${source.date})` : ""}
            </a>
          ))}
          <button
            type="button"
            data-notice-dismiss=""
            onClick={() => onDismiss(notice.id)}
            className="abh-notice-dismiss mt-2 w-fit text-sm font-medium text-foreground underline underline-offset-4"
          >
            Dismiss this update
          </button>
        </div>
      </div>
    </article>
  )
}

// ─── PAGE NOTICE BELL ──────────────────────────────────────────────────────
export function PageNoticeBell({ page, className }: { page: NoticePage; className?: string }) {
  // ── State & refs ──
  const [dailyEserviceNotices, setDailyEserviceNotices] = useState<HomeNotice[]>([])
  const [clockNow, setClockNow] = useState(0)
  const notices = page === "home"
    ? [...HOME_NOTICES, ...dailyEserviceNotices]
    : page === "services"
      ? [...PAGE_NOTICES.services, ...dailyEserviceNotices]
      : PAGE_NOTICES[page]
  const [open, setOpen] = useState(false)
  const mounted = useMounted()
  const [unread, setUnread] = useState(true)
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set(dismissedByPage.get(page) ?? []))
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pendingDismissFocus = useRef<"remaining" | "main" | null>(null)
  const titleId = useId()
  const panelId = useId()
  const reduceMotion = useReducedMotion()

  // ── Derived data ──
  const visibleNotices = notices.filter((notice) => {
    if (dismissedIds.has(notice.id)) return false
    if (!notice.expiresAt) return true
    const expiresAt = Date.parse(notice.expiresAt)
    return !Number.isFinite(expiresAt) || expiresAt > clockNow
  })
  const nextNoticeExpiry = notices.reduce<number | null>((nearest, notice) => {
    if (!notice.expiresAt) return nearest
    const expiresAt = Date.parse(notice.expiresAt)
    if (!Number.isFinite(expiresAt) || expiresAt <= clockNow) return nearest
    return nearest === null ? expiresAt : Math.min(nearest, expiresAt)
  }, null)
  const groups = visibleNotices.reduce<Array<{ label: string; notices: HomeNotice[] }>>((result, notice) => {
    const label = notice.category ?? VARIANT_LABEL[notice.variant]
    const group = result.find((item) => item.label === label)
    if (group) group.notices.push(notice)
    else result.push({ label, notices: [notice] })
    return result
  }, [])

  // ── Close helper: returns focus to the bell (used by Escape and ×) ──
  const closeAndRestoreFocus = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  // ── Effects (all hooks stay above the early return below) ──
  useEffect(() => {
    const frame = requestAnimationFrame(() => setClockNow(Date.now()))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!clockNow || nextNoticeExpiry === null) return
    const delay = Math.max(0, nextNoticeExpiry - Date.now() + 1)
    const timer = window.setTimeout(() => setClockNow(Date.now()), Math.min(delay, 2_147_483_647))
    return () => window.clearTimeout(timer)
  }, [clockNow, nextNoticeExpiry])

  useEffect(() => {
    const destination = pendingDismissFocus.current
    if (!destination) return
    pendingDismissFocus.current = null
    const frame = requestAnimationFrame(() => {
      if (destination === "main") {
        focusMainContent()
        return
      }
      const nextDismiss = panelRef.current?.querySelector<HTMLButtonElement>("[data-notice-dismiss]")
      ;(nextDismiss ?? buttonRef.current)?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [visibleNotices.length])

  useEffect(() => {
    if (!open || visibleNotices.length > 0) return
    const frame = requestAnimationFrame(() => {
      setOpen(false)
      focusMainContent()
    })
    return () => cancelAnimationFrame(frame)
  }, [open, visibleNotices.length])

  // Daily official-source changes are published into the existing Home and
  // Services bells. Static notices remain available if the feed is down.
  useEffect(() => {
    if (page !== "home" && page !== "services") {
      return
    }

    let active = true
    fetch("/api/eservice-updates", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return { updates: [] as EserviceBellUpdatePayload[] }
        return await response.json() as { updates?: EserviceBellUpdatePayload[] }
      })
      .then((data) => {
        if (!active || !Array.isArray(data.updates)) return
        const updates = data.updates.flatMap((update) => {
          if (
            typeof update.id !== "string" ||
            typeof update.header !== "string" ||
            typeof update.body !== "string" ||
            typeof update.sourceLabel !== "string" ||
            typeof update.sourceUrl !== "string" ||
            !update.sourceUrl.startsWith("https://") ||
            typeof update.createdAt !== "string"
          ) return []

          const createdAt = new Date(update.createdAt)
          const date = Number.isNaN(createdAt.getTime())
            ? undefined
            : `Official source updated ${new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeZone: "Africa/Johannesburg" }).format(createdAt)}`

          return [{
            id: update.id,
            variant: "info" as const,
            Icon: Megaphone,
            category: typeof update.category === "string" && update.category.trim()
              ? update.category.trim()
              : "Official eServices updates",
            header: update.header,
            body: update.body,
            sourceLabel: update.sourceLabel,
            sourceUrl: update.sourceUrl,
            date,
          }]
        })
        setDailyEserviceNotices(updates)
      })
      .catch(() => {
        if (active) setDailyEserviceNotices([])
      })

    return () => { active = false }
  }, [page])

  // Escape closes (focus returns to the bell); clicking outside closes
  // without stealing focus from wherever the person clicked.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!buttonRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [open])

  // Move focus into the panel on open. The panel is portaled to the end of
  // <body>, so without this a keyboard user pressing Tab after opening it
  // would land on whatever follows the bell in the page, not on the notices.
  useEffect(() => {
    if (open) panelRef.current?.focus({ preventScroll: true })
  }, [open])

  if (!visibleNotices.length) return null

  // ── Handlers ──
  const dismissNotice = (id: string) => {
    const next = new Set(dismissedIds)
    next.add(id)
    setDismissedIds(next)
    dismissedByPage.set(page, next)
    if (visibleNotices.length <= 1) {
      pendingDismissFocus.current = "main"
      setOpen(false)
      setUnread(false)
    } else {
      pendingDismissFocus.current = "remaining"
    }
  }

  const dismissAll = () => {
    const next = new Set(notices.map((notice) => notice.id))
    setDismissedIds(next)
    dismissedByPage.set(page, next)
    pendingDismissFocus.current = "main"
    setOpen(false)
    setUnread(false)
  }

  const toggle = () => {
    const nextOpen = !open
    setOpen(nextOpen)
    if (nextOpen) setUnread(false)
  }

  // ── Motion: the drawer enters from the right edge; reduced motion keeps only opacity ──
  const panelMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.1 } }
    : {
        initial: { opacity: 0, x: "100%" },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: "100%" },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
      }

  // ── Render ──
  return (
    <>
      <div className={cn("abh-page-notice-bell fixed right-3 top-[calc(var(--nav-h,74px)+0.65rem)] z-[9998] md:right-5", className)}>
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={`Open ${PAGE_LABEL[page]} notifications (${visibleNotices.length})`}
          className="abh-notice-trigger flex size-11 items-center justify-center rounded-full text-foreground transition-[color,box-shadow] hover:text-muted-foreground hover:shadow-[var(--shadow-card-lift)]"
        >
          <AnnouncementIconChip unread={unread} />
        </button>
      </div>

      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-labelledby={titleId}
              tabIndex={-1}
              {...panelMotion}
              className="abh-notice-drawer fixed right-0 top-[var(--nav-h,74px)] z-[9999] h-[calc(100dvh-var(--nav-h,74px))] max-h-none w-[min(28rem,100vw)] overflow-y-auto overscroll-contain rounded-l-[14px] bg-background p-5 shadow-xl outline-none md:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 id={titleId} className="text-lg font-semibold text-foreground">{PAGE_LABEL[page]} notices</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{visibleNotices.length} update{visibleNotices.length === 1 ? "" : "s"} remaining</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={dismissAll}
                    aria-label="Dismiss all notifications"
                    className="abh-notice-dismiss abh-notice-dismiss-all rounded-full text-sm font-medium text-muted-foreground transition-colors"
                  >
                    Dismiss all
                  </button>
                  <button
                    type="button"
                    onClick={closeAndRestoreFocus}
                    aria-label="Close notifications"
                    className="abh-close-chip inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {groups.map((group) => (
                  <section key={group.label} aria-label={group.label}>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">{group.label}</h3>
                    <div className="flex flex-col gap-2">
                      {group.notices.map((notice) => <NoticeCard key={notice.id} notice={notice} onDismiss={dismissNotice} />)}
                    </div>
                  </section>
                ))}
              </div>
              <div className="mt-4 flex justify-end pt-3">
                <button
                  type="button"
                  onClick={dismissAll}
                  aria-label="Dismiss all notifications"
                  className="abh-notice-dismiss abh-notice-dismiss-all rounded-full text-sm font-medium text-muted-foreground transition-colors"
                >
                  Dismiss all
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
