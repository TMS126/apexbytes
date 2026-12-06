"use client"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { BIZ } from "@/lib/brand"

const QR_ASSETS = [
  { src: "/qr1.png", platform: "contact card", reason: "save our contact details", detail: "Add ApexBytesHub to your phone" },
  { src: "/qr2.png", platform: "Google review", reason: "leave us a review", detail: "Tell others how we helped" },
  { src: "/qr3.png", platform: "location", reason: "find ApexBytesHub", detail: "Open our location in Maps" },
  { src: "/qr4.png", platform: "website", reason: "visit our website", detail: "Explore ApexBytesHub online" },
  { src: "/qr5.png", platform: "Instagram", reason: "follow us on Instagram", detail: "See our latest work and updates" },
  { src: "/qr6.png", platform: "Facebook", reason: "visit us on Facebook", detail: "See our page and updates" },
  { src: "/qr7.png", platform: "email", reason: "email ApexBytesHub", detail: "Start an email with us" },
  { src: "/qr8.png", platform: "WhatsApp", reason: "chat on WhatsApp", detail: "Open a conversation with ApexBytesHub" },
  { src: "/qr9.png", platform: "phone", reason: "call ApexBytesHub", detail: "Open your phone dialler" },
] as const
type QrAsset = (typeof QR_ASSETS)[number]

export function FooterQr() {
  const pathname = usePathname()
  const [qrAsset, setQrAsset] = useState<QrAsset>(QR_ASSETS[0])
  const qrTriggerRef = useRef<HTMLButtonElement>(null)
  const lastPointerWasTouch = useRef(false)
  const qrTooltipRef = useRef<HTMLSpanElement>(null)
  const [qrTooltipHovered, setQrTooltipHovered] = useState(false)
  const [qrTooltipFocused, setQrTooltipFocused] = useState(false)
  const [qrTooltipPinned, setQrTooltipPinned] = useState(false)
  const [qrTooltipPosition, setQrTooltipPosition] = useState<{ left: number; top: number } | null>(null)
  const [tooltipPortal, setTooltipPortal] = useState<HTMLElement | null>(null)
  const qrTooltipOpen = qrTooltipHovered || qrTooltipFocused || qrTooltipPinned

  useEffect(() => {
    setTooltipPortal(document.body)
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
  }, [qrTooltipOpen, qrAsset.src, tooltipPortal])

  useEffect(() => {
    if (!qrTooltipOpen) return
    const dismissOutside = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && qrTriggerRef.current?.contains(target)) return
      setQrTooltipPinned(false)
      qrTriggerRef.current?.blur()
    }
    document.addEventListener("pointerdown", dismissOutside)
    return () => document.removeEventListener("pointerdown", dismissOutside)
  }, [qrTooltipOpen])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setQrAsset((current) => {
      const candidates = QR_ASSETS.filter((asset) => asset.src !== current.src)
      return candidates[Math.floor(Math.random() * candidates.length)] ?? QR_ASSETS[0]
    }))
    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [pathname])

  return (
    <>
      <div className="abh-footer-qr-panel col-span-4 flex size-[220px] justify-center rounded-[14px] bg-white p-1">
                  <button
                    ref={qrTriggerRef}
                    type="button"
                    aria-label={`QR code to ${qrAsset.platform} for ${BIZ.name}`}
                    aria-describedby={qrTooltipOpen ? "footer-qr-tooltip" : undefined}
                    data-open={qrTooltipOpen ? "true" : undefined}
                    className="abh-qr-tooltip-trigger relative inline-flex size-[210px] cursor-help touch-manipulation border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    onClick={() => setQrTooltipPinned((current) => !current)}
                    onPointerDown={(event) => { lastPointerWasTouch.current = event.pointerType === "touch" }}
                    onFocus={() => { if (!lastPointerWasTouch.current) setQrTooltipFocused(true) }}
                    onBlur={() => setQrTooltipFocused(false)}
                    onPointerEnter={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(true) }}
                    onPointerLeave={(event) => { if (event.pointerType !== "touch") setQrTooltipHovered(false) }}
                    onKeyDown={(event) => {
                      lastPointerWasTouch.current = false
                      if (event.key === "Escape") {
                        setQrTooltipPinned(false)
                        event.currentTarget.blur()
                      }
                    }}
                  >
                    <Image src={qrAsset.src} alt={`QR code to ${qrAsset.platform} for ${BIZ.name}`} width={210} height={210} className="size-[210px] object-contain" priority={false} />
                  </button>
                </div>
      {tooltipPortal && createPortal(
        <span
          ref={qrTooltipRef}
          id="footer-qr-tooltip"
          role="tooltip"
          className={`abh-contact-tip abh-tooltip-surface abh-qr-tooltip pointer-events-none z-20 w-max px-2.5 py-1.5 text-center text-[0.68rem] leading-snug${qrTooltipOpen ? " abh-qr-tooltip--open" : ""}`}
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
