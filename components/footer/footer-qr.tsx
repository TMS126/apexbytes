"use client"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { BIZ } from "@/lib/brand"
import { FOOTER_QR_OPTIONS } from "@/lib/site-qr"

export function FooterQr() {
  const qrTriggerRef = useRef<HTMLAnchorElement>(null)
  const lastPointerWasTouch = useRef(false)
  const qrTooltipRef = useRef<HTMLSpanElement>(null)
  const [qrTooltipHovered, setQrTooltipHovered] = useState(false)
  const [qrTooltipFocused, setQrTooltipFocused] = useState(false)
  const [qrTooltipPosition, setQrTooltipPosition] = useState<{ left: number; top: number } | null>(null)
  const [qrAsset, setQrAsset] = useState<(typeof FOOTER_QR_OPTIONS)[number]>(FOOTER_QR_OPTIONS[0])
  const qrTooltipOpen = qrTooltipHovered || qrTooltipFocused
  const qrIsExternal = qrAsset.href.startsWith("https://")
  const tooltipPortal = qrTooltipOpen && typeof document !== "undefined" ? document.body : null

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * FOOTER_QR_OPTIONS.length)
    const frame = requestAnimationFrame(() => {
      setQrAsset(FOOTER_QR_OPTIONS[randomIndex] ?? FOOTER_QR_OPTIONS[0])
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const trigger = qrTriggerRef.current
    const tooltip = qrTooltipRef.current
    if (!qrTooltipOpen || !trigger || !tooltip || !tooltipPortal) return

    const updatePosition = () => {
      const anchor = trigger.getBoundingClientRect()
      const tip = tooltip.getBoundingClientRect()
      const edge = 12
      const gap = 8
      const maxLeft = Math.max(edge, window.innerWidth - tip.width - edge)
      const left = Math.min(Math.max(anchor.left + anchor.width / 2 - tip.width / 2, edge), maxLeft)
      let top = anchor.bottom + gap
      if (top + tip.height > window.innerHeight - edge) top = anchor.top - tip.height - gap
      const maxTop = Math.max(edge, window.innerHeight - tip.height - edge)
      top = Math.min(Math.max(top, edge), maxTop)
      setQrTooltipPosition({ left, top })
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
    }
  }, [qrTooltipOpen, tooltipPortal, qrAsset])

  useEffect(() => {
    if (!qrTooltipOpen) return
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setQrTooltipHovered(false)
      setQrTooltipFocused(false)
      qrTriggerRef.current?.blur()
    }
    document.addEventListener("keydown", dismissOnEscape)
    return () => {
      document.removeEventListener("keydown", dismissOnEscape)
    }
  }, [qrTooltipOpen])

  return (
    <>
      <div className="abh-qr-panel abh-footer-qr-panel col-span-4 flex w-[220px] flex-col items-center gap-1">
                  <a
                    ref={qrTriggerRef}
                    href={qrAsset.href}
                    target={qrIsExternal ? "_blank" : undefined}
                    rel={qrIsExternal ? "noopener noreferrer" : undefined}
                    aria-label={`${qrAsset.reason} for ${BIZ.name}${qrIsExternal ? " (opens in a new tab)" : ""}`}
                    aria-describedby={qrTooltipOpen ? "footer-qr-tooltip" : undefined}
                    data-open={qrTooltipOpen ? "true" : undefined}
                    className="abh-qr-tooltip-trigger relative inline-flex size-[190px] cursor-pointer touch-manipulation border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    onPointerDown={(event) => { lastPointerWasTouch.current = event.pointerType === "touch" }}
                    onFocus={() => { if (!lastPointerWasTouch.current) setQrTooltipFocused(true) }}
                    onBlur={() => setQrTooltipFocused(false)}
                    onPointerEnter={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(true) }}
                    onPointerLeave={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(false) }}
                    onKeyDown={() => { lastPointerWasTouch.current = false }}
                  >
                    <Image src={qrAsset.src} alt="" width={190} height={190} className="size-[190px] object-contain" priority={false} />
                  </a>
                  <a href={qrAsset.href} target={qrIsExternal ? "_blank" : undefined} rel={qrIsExternal ? "noopener noreferrer" : undefined} className="text-xs font-medium text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground">
                    Open {qrAsset.platform}{qrIsExternal ? " (new tab)" : ""}
                  </a>
                </div>
      {tooltipPortal && createPortal(
        <span
          ref={qrTooltipRef}
          id="footer-qr-tooltip"
          role="tooltip"
          className={`abh-contact-tip abh-tooltip-surface abh-qr-tooltip pointer-events-none z-20 w-max px-2.5 py-1.5 text-center text-xs leading-snug${qrTooltipOpen ? " abh-qr-tooltip--open" : ""}`}
          style={qrTooltipPosition ? { left: qrTooltipPosition.left, top: qrTooltipPosition.top, visibility: "visible" } : { visibility: "hidden" }}
        >
          <span className="block font-medium text-foreground">Scan to {qrAsset.reason}</span>
          <span className="block text-muted-foreground">{qrAsset.detail}</span>
        </span>,
        tooltipPortal,
      )}
    </>
  )
}
