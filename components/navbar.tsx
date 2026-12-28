// components/navbar.tsx
"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { useTheme } from "next-themes"
import { useReducedMotion } from "framer-motion"
import { useRouter, usePathname } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Sun, Moon, CaretDown, Calculator, FilePdf, FileText, ClipboardText, ArrowRight } from "@phosphor-icons/react"
import { NAV_ITEMS, HUB_NAMES } from "@/lib/brand"
import { HUB_ORDER, hubRouteFor, serviceRouteFor } from "@/components/services-page/lib"
import { HUBS } from "@/lib/data"
import { HubIcon } from "@/components/services-page/shared"
import { cn } from "@/lib/utils"
import { useCalculatorOpen } from "@/hooks/use-calculator-open"
import { useNavVisibility, useMobileMenu, useNavContrast } from "@/hooks/use-navbar"
import { MobileMenu } from "@/components/navbar/mobile-menu"
import { NavQuoteCta } from "@/components/navbar/quote-cta"
import { DesktopMenu } from "@/components/navbar/desktop-menu"
import { ChristmasHat } from "@/components/christmas-hat"
import { isDetFrameworkHub, useDetFrameworkHours } from "@/components/services-page/det-hours"

// Shared by both the logo icon's neutral color and the nav-controls'
// neutral color — previously duplicated as two near-identical ternary
// chains; same inputs, same logic, now one function.
function resolveNeutralColor(mounted: boolean, theme: string | undefined, darkBehind: boolean): string {
  if (!mounted) return "#3f3f46"
  if (darkBehind) return "#f4f4f5"
  if (theme === "dark") return "#e4e4e7"
  return "#3f3f46"
}

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const calculatorOpen = useCalculatorOpen()
  const reduceMotion = useReducedMotion()
  const { available: detAvailable, checking: detChecking, nextChange: detNextChange } = useDetFrameworkHours()
  const detClosed = !detChecking && !detAvailable
  const detClosedLabel = detChecking ? "Checking hours…" : `Closed · ${detNextChange}`

  // Keep theme-dependent markup deterministic during SSR and the first client
  // render. next-themes resolves the stored theme only after hydration.
  const [mounted, setMounted] = useState(false)
  const [ctaPulse, setCtaPulse] = useState(false)
  const [hasScrolled, setHasScrolled] = useState(false)
  const [activeSubmenu, setActiveSubmenu] = useState<"services" | "tools" | null>(null)
  const submenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const navVisible = useNavVisibility()
  const { menuOpen, setMenuOpen } = useMobileMenu()
  const isDarkBehind = useNavContrast()
  const isLogoDarkBehind = useNavContrast(0.07)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const update = () => setHasScrolled(window.scrollY > 80)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  const menuToggleRef = useRef<HTMLButtonElement>(null)

  // Closes whichever menu (mobile overlay or desktop dropdown) is open
  // whenever the route changes — including via browser back/forward,
  // which bypasses navigate()'s own setMenuOpen(false).
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMenuOpen(false))
    return () => cancelAnimationFrame(frame)
  }, [pathname, setMenuOpen])

  useEffect(() => {
    const resetFrame = requestAnimationFrame(() => setCtaPulse(false))
    if (pathname === "/contact") return () => cancelAnimationFrame(resetFrame)
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 2) {
        setCtaPulse(true)
        window.removeEventListener("scroll", onScroll)
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(resetFrame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [pathname])

  const navigate = useCallback(
    (path: string) => {
      router.push(path)
      setMenuOpen(false)
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    },
    [router, setMenuOpen, reduceMotion]
  )

  const handleThemeToggle = () => setTheme(theme === "dark" ? "light" : "dark")
  const openSubmenu = (id: "services" | "tools") => {
    if (submenuTimer.current) clearTimeout(submenuTimer.current)
    setActiveSubmenu(id)
  }
  const closeSubmenuSoon = () => {
    if (submenuTimer.current) clearTimeout(submenuTimer.current)
    submenuTimer.current = setTimeout(() => setActiveSubmenu(null), 140)
  }

  const glassPillClass = "py-2 pointer-events-auto"

  const neutralColor = useMemo(
    () => resolveNeutralColor(mounted, theme, isDarkBehind),
    [mounted, theme, isDarkBehind]
  )

  const useLightLogoIcon = mounted && (isLogoDarkBehind || theme === "dark")

  const toolNavItems = [
    { label: "Quote Calc", path: "/tools/quote", Icon: Calculator },
    { label: "JPG to PDF", path: "/tools/jpg-to-pdf", Icon: FilePdf },
    { label: "CV Writer", path: "/tools/cv-writing", Icon: FileText },
    { label: "Intake Form", path: "/tools/intake-form", Icon: ClipboardText },
  ] as const

  if (calculatorOpen) return null

  return (
    <>
      <header
        data-nav-scrolled={hasScrolled ? "true" : "false"}
        data-nav-visible={navVisible && !menuOpen ? "true" : "false"}
        aria-hidden={!navVisible && !menuOpen}
        inert={!navVisible && !menuOpen}
        className={cn(
          "abh-site-header fixed left-0 right-0 top-[var(--banner-h,0px)] z-[9999] flex flex-col border-b border-transparent bg-transparent pointer-events-none transition-[top,transform,opacity,background-color,backdrop-filter] duration-300 ease-out motion-reduce:transition-none",
          !navVisible && !menuOpen ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        {activeSubmenu && (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="abh-close-backdrop fixed inset-0 top-[var(--nav-h)] z-0 bg-black/35 opacity-100 transition-opacity duration-200 pointer-events-auto"
            onClick={() => setActiveSubmenu(null)}
          />
        )}
        <div className="abh-layout-container flex h-[var(--nav-h)] items-center justify-center">
<div className="abh-nav-capsule relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 xl:grid-cols-[1fr_auto_1fr]">            {/* Logo */}
                <Link
              href="/"
              aria-label="ApexBytesHub — go to homepage"
              aria-hidden={menuOpen || !navVisible}
              inert={menuOpen || !navVisible}
              tabIndex={menuOpen || !navVisible ? -1 : 0}
              className={cn(
                glassPillClass,
                "flex items-center gap-2 cursor-pointer select-none pointer-events-auto group bg-transparent hover:bg-transparent active:bg-transparent focus-visible:bg-transparent shadow-none hover:shadow-none transition-all duration-300 px-1",
                menuOpen || !navVisible
                  ? "opacity-0 -translate-y-20 pointer-events-none"
                  : "opacity-100 translate-y-0 pointer-events-auto"
              )}
              style={{ transition: reduceMotion ? "none" : "opacity 300ms, transform 300ms" }}
              onClick={() => {
                setMenuOpen(false)
                window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
              }}
            >
              <span className="relative inline-flex shrink-0">
                <Image
                  src="/logo.png"
                  alt=""
                  width={36}
                  height={36}
                  className="relative block w-8 h-8 md:w-9 md:h-9 object-contain transition-[filter] duration-300"
                  style={{ filter: useLightLogoIcon ? "brightness(0) invert(1)" : "brightness(0)" }}
                />
                <ChristmasHat />
              </span>
              <div
                className="flex max-w-[200px] items-center overflow-hidden font-sans text-[1rem] font-medium min-[360px]:text-[1.12rem] leading-none tracking-tight"
              >
                <span className="whitespace-nowrap transition-colors duration-300 abh-logo-primary">
                  ApexBytesHub
                </span>
              </div>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-8 pointer-events-auto xl:flex">
              {NAV_ITEMS.filter((item) => !item.isCta).map((item) => {
                const active = pathname === item.path || (item.path !== "/" && pathname.startsWith(`${item.path}/`))
                const submenu = item.id === "services"
                  ? HUB_ORDER.map((hubId) => ({ label: HUB_NAMES[hubId], path: hubRouteFor(hubId) }))
                  : item.id === "tools"
                    ? [
                        { label: "Quote Calc", path: "/tools/quote" },
                        { label: "JPG to PDF", path: "/tools/jpg-to-pdf" },
                        { label: "CV Writer", path: "/tools/cv-writing" },
                        { label: "Intake Form", path: "/tools/intake-form" },
                      ]
                    : null

                return (
                  <div
                    key={item.id}
                    className="group/nav relative flex items-center gap-1"
                    onMouseEnter={() => submenu && openSubmenu(item.id as "services" | "tools")}
                    onMouseLeave={submenu ? closeSubmenuSoon : undefined}
                    onFocus={() => submenu && openSubmenu(item.id as "services" | "tools")}
                    onBlur={(event) => {
                      if (submenu && !event.currentTarget.contains(event.relatedTarget as Node | null)) closeSubmenuSoon()
                    }}
                    onKeyDown={(event) => {
                      if (submenu && event.key === "Escape" && activeSubmenu === item.id) {
                        event.currentTarget.querySelector("a")?.focus()
                        setActiveSubmenu(null)
                      }
                    }}
                  >
                    <Link
                      href={item.path}
                      aria-current={active ? "page" : undefined}
                      aria-haspopup={submenu ? "true" : undefined}
                      aria-expanded={submenu ? activeSubmenu === item.id : undefined}
                      className={cn("abh-link-underline whitespace-nowrap py-3 text-[0.9rem] font-semibold text-muted-foreground", active && "text-foreground")}
                    >
                      {item.label}
                    </Link>
                    {submenu && <CaretDown size={12} weight="bold" aria-hidden="true" className={cn("transition-transform", activeSubmenu === item.id && "rotate-180")} />}
                    {submenu && activeSubmenu === item.id && (
                      <div
                        className={cn("abh-navbar-submenu absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2 p-5 shadow-xl", item.id === "services" ? "w-[min(1120px,calc(100vw-3rem))]" : "flex w-[min(280px,calc(100vw-3rem))] flex-col gap-1")}
                        onMouseEnter={() => openSubmenu(item.id as "services" | "tools")}
                        onMouseLeave={closeSubmenuSoon}
                      >
                        {item.id === "services" ? (
                          <>
                            <div className="grid grid-cols-5 gap-5">
                              {HUB_ORDER.map((hubId) => {
                                const hub = HUBS[hubId]
                                return (
                                  <div key={hubId} className="min-w-0">
                                    {isDetFrameworkHub(hubId) && !detAvailable ? (
                                      <span aria-disabled="true" className="block w-fit py-1 text-sm text-muted-foreground opacity-55 grayscale" title={detClosedLabel}>
                                        <HubIcon id={hubId} size={20} weight="regular" />
                                        {HUB_NAMES[hubId]} · Closed
                                      </span>
                                    ) : (
                                      <Link
                                        href={hubRouteFor(hubId)}
                                        aria-current={pathname === hubRouteFor(hubId) || pathname.startsWith(`${hubRouteFor(hubId)}/`) ? "page" : undefined}
                                        className="abh-link-underline block w-fit py-1 text-sm text-muted-foreground hover:text-foreground"
                                      >
                                        <HubIcon id={hubId} size={20} weight="regular" />
                                        {HUB_NAMES[hubId]}
                                      </Link>
                                    )}
                                    <div className="space-y-1">
                                      {hub.sections.flatMap((section) => section.items.map((service) => ({ ...service, sectionTitle: section.title }))).slice(0, 5).map((service) => (
                                        isDetFrameworkHub(hubId) && !detAvailable ? (
                                          <span key={`${service.sectionTitle}-${service.name}`} aria-disabled="true" title={detClosedLabel} className="block w-fit py-1 text-sm text-muted-foreground opacity-55 grayscale">
                                            {service.name} · Closed
                                          </span>
                                        ) : (
                                          <Link
                                            key={`${service.sectionTitle}-${service.name}`}
                                            href={serviceRouteFor(hubId, service.sectionTitle, service.name)}
                                            aria-current={pathname === serviceRouteFor(hubId, service.sectionTitle, service.name) ? "page" : undefined}
                                            className="abh-link-underline block w-fit py-1 text-sm text-muted-foreground hover:font-bold"
                                          >
                                            {service.name}
                                          </Link>
                                        )
                                      ))}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                            <div className="mt-5 flex justify-end border-t border-border/60 pt-4">
                              <Link
                                href="/services"
                                aria-current={pathname === "/services" ? "page" : undefined}
                                className={cn("abh-link-underline flex w-fit items-center gap-2 py-1 text-sm text-muted-foreground hover:text-foreground", pathname === "/services" && "font-bold text-foreground")}
                              >
                                View all services
                                <ArrowRight size={14} weight="bold" aria-hidden="true" />
                              </Link>
                            </div>
                          </>
                        ) : (
                          toolNavItems.map((subitem) => {
                            const selected = pathname === subitem.path || pathname.startsWith(`${subitem.path}/`)
                            const ToolIcon = subitem.Icon
                            return (
                              <Link
                                key={subitem.path}
                                href={subitem.path}
                                aria-current={selected ? "page" : undefined}
                                className={cn("abh-link-underline flex w-fit items-center gap-2 py-1 text-sm text-muted-foreground hover:font-bold", selected && "font-bold text-foreground")}
                              >
                                <ToolIcon size={16} weight="regular" aria-hidden="true" />
                                <span>{subitem.label}</span>
                              </Link>
                            )
                          })
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </nav>

            <div
              className={cn(
                "relative col-start-3 ml-auto flex items-center gap-3 pointer-events-auto transition-all duration-300",
                !navVisible && !menuOpen ? "-translate-y-20 opacity-0" : "translate-y-0 opacity-100"
              )}
              aria-hidden={!navVisible && !menuOpen}
              inert={!navVisible && !menuOpen}
              style={{ transition: reduceMotion ? "none" : "opacity 300ms, transform 300ms" }}
            >
              <button
                ref={menuToggleRef}
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="abh-nav-control order-2 flex size-10 items-center justify-center transition-colors hover:text-foreground active:scale-95 xl:hidden"
              >
                <span className="relative w-4 h-[12px] flex flex-col justify-between items-center" aria-hidden="true">
                  <span
                    className="w-full h-[2.5px] rounded-full transition-transform duration-300 ease-out"
                    style={{
                      backgroundColor: neutralColor,
                      transform: menuOpen ? "translateY(4.75px) rotate(45deg)" : "none",
                    }}
                  />
                  <span
                    className="w-full h-[2.5px] rounded-full transition-all duration-200 ease-out"
                    style={{
                      backgroundColor: neutralColor,
                      opacity: menuOpen ? 0 : 1,
                      transform: menuOpen ? "scaleX(0)" : "scaleX(1)",
                    }}
                  />
                  <span
                    className="w-full h-[2.5px] rounded-full transition-transform duration-300 ease-out"
                    style={{
                      backgroundColor: neutralColor,
                      transform: menuOpen ? "translateY(-4.75px) rotate(-45deg)" : "none",
                    }}
                  />
                </span>
              </button>

              <DesktopMenu
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                pathname={pathname}
                navigate={navigate}
                neutralColor={neutralColor}
                theme={theme}
                triggerRef={menuToggleRef}
                ctaPulse={ctaPulse}
                detClosed={detClosed}
                detClosedLabel={detClosedLabel}
              />

              <button type="button" onClick={handleThemeToggle} className="order-1 flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground sm:hidden" aria-label="Toggle theme">
                {mounted && (theme === "dark" ? <Moon size={19} weight="regular" /> : <Sun size={19} weight="regular" />)}
              </button>

              <div className="order-3 hidden items-center gap-5 xl:flex">
                <button type="button" onClick={handleThemeToggle} className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground" aria-label="Toggle theme">
                  {mounted && (theme === "dark" ? <Moon size={18} weight="fill" /> : <Sun size={18} weight="fill" />)}
                </button>
                <NavQuoteCta pathname={pathname} />              </div>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu menuOpen={menuOpen} setMenuOpen={setMenuOpen} pathname={pathname} neutralColor={neutralColor} detClosed={detClosed} detClosedLabel={detClosedLabel} />
    </>
  )
}
