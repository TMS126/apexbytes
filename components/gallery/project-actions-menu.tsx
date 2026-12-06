// components/gallery/project-actions-menu.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import Link from "next/link"
import { useEffect, useId, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowUpRight,
  DotsThree,
  Heart,
  LinkSimple,
  ShareNetwork,
} from "@phosphor-icons/react"
import { ShareSheet } from "@/components/share/share-sheet"

// ── Constants ──────────────────────────────────────────────────────────────
const LIKES_STORAGE_KEY = "apexbytes-gallery-likes"

type SiblingProject = { id: string; title: string }

// ── Project actions menu ───────────────────────────────────────────────────
export function ProjectActionsMenu({
  projectId,
  title,
  hubLabel,
  inquireHref,
  siblings,
}: {
  projectId: string
  title: string
  hubLabel: string
  inquireHref: string
  siblings: SiblingProject[]
}) {
  // ── State ──
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [status, setStatus] = useState("")
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const panelId = useId()

  // ── Load saved state ──
  useEffect(() => {
    let frame = 0
    try {
      const ids: string[] = JSON.parse(localStorage.getItem(LIKES_STORAGE_KEY) || "[]")
      frame = requestAnimationFrame(() => setSaved(ids.includes(projectId)))
    } catch {
      // localStorage can be unavailable in private modes; the menu still works.
    }
    return () => cancelAnimationFrame(frame)
  }, [projectId])

  // ── Outside click / Escape ──
  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  useEffect(() => () => clearTimeout(statusTimer.current), [])

  // ── Actions ──
  const flash = (message: string) => {
    setStatus(message)
    clearTimeout(statusTimer.current)
    statusTimer.current = setTimeout(() => setStatus(""), 1800)
  }

  const openShare = () => {
    setShareUrl(window.location.href)
    setOpen(false)
  }

  const toggleSave = () => {
    try {
      const ids = new Set<string>(JSON.parse(localStorage.getItem(LIKES_STORAGE_KEY) || "[]"))
      if (ids.has(projectId)) ids.delete(projectId)
      else ids.add(projectId)
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify([...ids]))
      setSaved(ids.has(projectId))
      flash(ids.has(projectId) ? "Saved to your list" : "Removed from saved")
    } catch {
      setSaved((current) => !current)
      flash("Saved for this visit")
    }
  }

  return (
    <div className="gallery-case-actions" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="gallery-case-menu-btn"
        aria-label="Project actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <DotsThree size={20} weight="regular" aria-hidden="true" />
      </button>

      {open && (
        <div id={panelId} className="gallery-case-menu-panel" role="menu" aria-label="Project actions">
          <button type="button" role="menuitem" className="gallery-case-menu-item" onClick={openShare}>
            <ShareNetwork size={16} weight="regular" aria-hidden="true" />
            <span>Share project</span>
          </button>

          <button type="button" role="menuitem" className="gallery-case-menu-item" onClick={toggleSave}>
            <Heart size={16} weight={saved ? "fill" : "bold"} aria-hidden="true" />
            <span>{saved ? "Saved to your list" : "Save project"}</span>
          </button>

          <div className="gallery-case-menu-sep" role="separator" />

          <Link href="/gallery" role="menuitem" className="gallery-case-menu-item">
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>All projects</span>
          </Link>

          <Link href={inquireHref} role="menuitem" className="gallery-case-menu-item">
            <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
            <span>Enquire about a similar project</span>
          </Link>

          {siblings.length > 0 && (
            <>
              <div className="gallery-case-menu-sep" role="separator" />
              <p className="gallery-case-menu-label">More from {hubLabel}</p>
              {siblings.slice(0, 4).map((sibling) => (
                <Link
                  key={sibling.id}
                  href={`/gallery/${sibling.id}`}
                  role="menuitem"
                  className="gallery-case-menu-item"
                >
                  <LinkSimple size={16} weight="regular" aria-hidden="true" />
                  <span className="gallery-case-menu-link">{sibling.title}</span>
                </Link>
              ))}
            </>
          )}
        </div>
      )}

      {/* Status lives outside the menu so it is still announced after the menu closes */}
      <span className="sr-only" role="status" aria-live="polite">{status}</span>

      <ShareSheet
        open={shareUrl !== null}
        onClose={() => {
          setShareUrl(null)
          buttonRef.current?.focus()
        }}
        url={shareUrl ?? ""}
        title={title}
        subtitle={hubLabel}
      />
    </div>
  )
} 
