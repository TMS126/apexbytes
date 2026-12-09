"use client"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { BIZ } from "@/lib/brand"
import { SITE_QR } from "@/lib/site-qr"

const FOOTER_QR_ASSETS = Array.from({ length: 9 }, (_, index) => `/qr${index + 1}.png`)

export function FooterQr() {
  const qrTriggerRef = useRef<HTMLButtonElement>(null)
  const lastPointerWasTouch = useRef(false)
  const qrTooltipRef = useRef<HTMLSpanElement>(null)
  const [qrTooltipHovered, setQrTooltipHovered] = useState(false)
  const [qrTooltipFocused, setQrTooltipFocused] = useState(false)
  const [qrTooltipPinned, setQrTooltipPinned] = useState(false)
  const [qrTooltipPosition, setQrTooltipPosition] = useState<{ left: number; top: number } | null>(null)
  const [qrAsset, setQrAsset] = useState(FOOTER_QR_ASSETS[0])
  const qrTooltipOpen = qrTooltipHovered || qrTooltipFocused || qrTooltipPinned
  const tooltipPortal = qrTooltipOpen && typeof document !== "undefined" ? document.body : null

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * FOOTER_QR_ASSETS.length)
    const frame = requestAnimationFrame(() => {
      setQrAsset(FOOTER_QR_ASSETS[randomIndex] ?? FOOTER_QR_ASSETS[0])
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
  }, [qrTooltipOpen, tooltipPortal])

  useEffect(() => {
    if (!qrTooltipOpen) return
    const dismissOutside = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && qrTriggerRef.current?.contains(target)) return
      setQrTooltipPinned(false)
      qrTriggerRef.current?.blur()
    }
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setQrTooltipHovered(false)
      setQrTooltipFocused(false)
      setQrTooltipPinned(false)
    }
    document.addEventListener("pointerdown", dismissOutside)
    document.addEventListener("keydown", dismissOnEscape)
    return () => {
      document.removeEventListener("pointerdown", dismissOutside)
      document.removeEventListener("keydown", dismissOnEscape)
    }
  }, [qrTooltipOpen])

  return (
    <>
      <div className="abh-qr-panel abh-footer-qr-panel col-span-4 size-[220px]">
                  <button
                    ref={qrTriggerRef}
                    type="button"
                    aria-label={`QR code to ${SITE_QR.platform} for ${BIZ.name}`}
                    aria-describedby={qrTooltipOpen ? "footer-qr-tooltip" : undefined}
                    data-open={qrTooltipOpen ? "true" : undefined}
                    className="abh-qr-tooltip-trigger relative inline-flex size-[210px] cursor-help touch-manipulation border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    onClick={() => setQrTooltipPinned((current) => !current)}
                    onPointerDown={(event) => { lastPointerWasTouch.current = event.pointerType === "touch" }}
                    onFocus={() => { if (!lastPointerWasTouch.current) setQrTooltipFocused(true) }}
                    onBlur={() => setQrTooltipFocused(false)}
                    onPointerEnter={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(true) }}
                    onPointerLeave={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(false) }}
                    onKeyDown={() => { lastPointerWasTouch.current = false }}
                  >
                    <Image src={qrAsset} alt={`QR code for ${BIZ.name}`} width={210} height={210} className="size-[210px] object-contain" priority={false} />
                  </button>
                </div>
      {tooltipPortal && createPortal(
        <span
          ref={qrTooltipRef}
          id="footer-qr-tooltip"
          role="tooltip"
          className={`abh-contact-tip abh-tooltip-surface abh-qr-tooltip pointer-events-none z-20 w-max px-2.5 py-1.5 text-center text-xs leading-snug${qrTooltipOpen ? " abh-qr-tooltip--open" : ""}`}
          style={qrTooltipPosition ? { left: qrTooltipPosition.left, top: qrTooltipPosition.top, visibility: "visible" } : { visibility: "hidden" }}
        >
          <span className="block font-medium text-foreground">Scan to {SITE_QR.reason}</span>
          <span className="block text-muted-foreground">{SITE_QR.detail}</span>
        </span>,
        tooltipPortal,
      )}
    </>
  )
}
