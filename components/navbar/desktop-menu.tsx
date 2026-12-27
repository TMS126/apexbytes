// components/navbar/desktop-menu.tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { NAV_ITEMS, BRAND, HUB_COLORS } from "@/lib/brand"
import { HUB_ORDER, hubRouteFor, serviceRouteFor } from "@/components/services-page/lib"
import { HUBS } from "@/lib/data"
import { cn } from "@/lib/utils"
import { isDetFrameworkHub } from "@/components/services-page/det-hours"

// ============================================================
// TOKENS
// ============================================================
// Same verified pairing already used by MobileMenu and the header
// controls — see navbar.tsx for the WCAG contrast history behind
// these two values.
const HOVER_FILL = BRAND.orangeDark

interface DesktopMenuProps {
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
  pathname: string
  navigate: (path: string) => void
  neutralColor: string
  theme: string | undefined
  triggerRef: React.RefObject<HTMLButtonElement | null>
  ctaPulse: boolean
  detAvailable: boolean
  detClosedLabel: string
}

// ============================================================
// DESKTOP DROPDOWN MENU
// ============================================================
// Anchored under the header controls pill (top-right, where the
// hamburger toggle lives) instead of centered like the mobile
// full-screen overlay. Vertical list, compact 8px radii + the same
// --shadow-card-lift token the services/gallery cards use
// everywhere else on the site. Hovering "Services" reveals a single
// flyout of the five hubs; nothing nests beyond that one level.
export function DesktopMenu({
  menuOpen,
  setMenuOpen,
  pathname,
  navigate,
  neutralColor,
  theme,
  triggerRef,
  ctaPulse,
  detAvailable,
  detClosedLabel,
}: DesktopMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [contactHovered, setContactHovered] = useState(false)

  // ── Close on outside click / Escape ──────────────────────────────
  useEffect(() => {
    if (!menuOpen || window.matchMedia("(max-width: 767px)").matches) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (containerRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      setMenuOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [menuOpen, setMenuOpen, triggerRef])

  // Collapse the hubs flyout whenever the menu itself closes, so it
  // isn't already expanded the next time the menu opens.
  useEffect(() => {
    if (!menuOpen) requestAnimationFrame(() => setServicesOpen(false))
  }, [menuOpen])

  return (
    <div
      ref={containerRef}
      aria-hidden={!menuOpen}
      inert={!menuOpen}
      className={cn(
        "hidden md:block absolute right-0 top-full mt-4 min-w-[230px] rounded-lg border border-border/60 bg-background p-3 shadow-[var(--shadow-card-lift)] transition-all duration-200 ease-out origin-top-right motion-reduce:transition-none",
        menuOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
      )}
    >
      <nav className="flex flex-col gap-1.5" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          // FIX (carried from the old desktop pill in navbar.tsx): exact-path
          // matching meant a hub page like /services/print never marked
          // "Services" as active. Every other item still uses exact match;
          // only the Services item's own sub-tree needs the wider check.
          const isActive =
            pathname === item.path ||
            (item.path === "/services" && pathname.startsWith("/services")) ||
            (item.path === "/tools" && pathname.startsWith("/tools"))
          const isServices = item.id === "services"
          const activeHubId = isServices ? HUB_ORDER.find((hubId) => pathname.startsWith(hubRouteFor(hubId))) : undefined
          const underlineColor = activeHubId
            ? theme === "dark" ? HUB_COLORS[activeHubId].accentDark : HUB_COLORS[activeHubId].accentLight
            : "var(--line-rule)"

          if (item.isCta) {
            return (
              <div key={item.id} className="pt-1 pb-1">
                <button
                  type="button"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => navigate(item.path)}
                  onMouseEnter={() => setContactHovered(true)}
                  onMouseLeave={() => setContactHovered(false)}
                  aria-current={isActive ? "page" : undefined}
                  style={{ backgroundColor: contactHovered ? HOVER_FILL : BRAND.blue }}
                  className={cn(
                    "w-full rounded-full px-4 py-3 text-left text-base font-medium text-white transition-colors duration-200",
                    ctaPulse && "abh-cta-pulse"
                  )}
                >
                  {item.label}
                </button>
              </div>
            )
          }

          return (
            <div
              key={item.id}
              className="relative"
              onMouseEnter={() => isServices && setServicesOpen(true)}
              onMouseLeave={() => isServices && setServicesOpen(false)}
            >
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => navigate(item.path)}
                onFocus={() => isServices && setServicesOpen(true)}
                aria-current={isActive ? "page" : undefined}
                aria-haspopup={isServices ? "true" : undefined}
                aria-expanded={isServices ? servicesOpen : undefined}
                style={{ color: neutralColor, ["--link-underline-color" as string]: underlineColor }}
                className={cn(
                  "relative w-full text-left px-4 py-2.5 text-base whitespace-nowrap transition-colors duration-150 after:absolute after:left-1/2 after:bottom-1 after:h-px after:w-[calc(100%-2rem)] after:-translate-x-1/2 after:origin-center after:bg-[var(--link-underline-color)] after:transition-transform",
                  isActive ? "font-semibold after:scale-x-100" : "font-semibold after:scale-x-0"
                )}
              >
                {item.label}
              </button>

              {isServices && (
                <div
                    aria-hidden={!servicesOpen}
                    className={cn(
                    "absolute right-full top-0 mr-3 grid w-[min(360px,calc(100vw-2rem))] max-h-[min(70vh,620px)] overflow-y-auto grid-cols-2 gap-1.5 rounded-lg border border-border/60 bg-background p-3 shadow-[var(--shadow-card-lift)] transition-all duration-150 ease-out origin-top-right motion-reduce:transition-none",
                    servicesOpen ? "opacity-100 translate-x-0 pointer-events-auto" : "opacity-0 translate-x-1 pointer-events-none"
                  )}
                >
                  {HUB_ORDER.flatMap((hubId) => HUBS[hubId].sections.flatMap((section) => section.items.slice(0, 1).map((service) => ({ hubId, service, sectionTitle: section.title })))).map(({ hubId, service, sectionTitle }) => {
                    const servicePath = serviceRouteFor(hubId, sectionTitle, service.name)
                    const isServiceActive = pathname === servicePath
                    const hubAvailable = !isDetFrameworkHub(hubId) || detAvailable
                    return (
                      <button
                        key={servicePath}
                        type="button"
                        disabled={!hubAvailable}
                        tabIndex={menuOpen && servicesOpen ? 0 : -1}
                        onClick={() => navigate(servicePath)}
                        aria-current={isServiceActive ? "page" : undefined}
                        aria-label={hubAvailable ? service.name : `${service.name}, closed. ${detClosedLabel}`}
                        style={{ color: hubAvailable ? neutralColor : undefined }}
                        className={cn("w-full rounded-lg bg-card px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 hover:bg-muted", isServiceActive && "font-semibold", !hubAvailable && "cursor-not-allowed opacity-55 grayscale")}
                      >
                        <span className="block truncate">{service.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{hubAvailable ? sectionTitle : `Closed · ${detClosedLabel}`}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </div>
  )
}
