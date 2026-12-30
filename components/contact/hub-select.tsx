// components/contact/hub-select.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { useMounted } from "@/hooks/use-mounted"
import { useTheme } from "next-themes"
import { CaretDown } from "@phosphor-icons/react"
import { TOKEN } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { FORM_HUB_KEYS, getFormHubColor } from "@/lib/contact-data"

// Bug fix: hardcoded #9A9A9A/#777777 placeholder colors → tokens. Also
// replaced direct DOM style mutation on hover (e.currentTarget.style.color)
// with real React state — mixing manual style writes with re-renders can
// leave a stale color stuck if a re-render lands mid-hover.
export function HubSelect({ value, onChange, id = "contact-service", errorId }: { value: string; onChange: (val: string) => void; id?: string; errorId?: string }) {

  const [isOpen, setIsOpen] = useState(false)
  const mounted = useMounted()
  const [hoveredOption, setHoveredOption] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, Object.keys(FORM_HUB_KEYS).indexOf(value)))
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const isDark = mounted && resolvedTheme === "dark"
  const options = Object.keys(FORM_HUB_KEYS)
  const activeColor = value ? getFormHubColor(value, isDark) : undefined
  const placeholderColor = isDark ? TOKEN.neutral400 : TOKEN.neutral500

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [isOpen])

  const selectOption = (option: string) => {
    onChange(option)
    setActiveIndex(options.indexOf(option))
    setIsOpen(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") {
      if (isOpen) event.preventDefault()
      setIsOpen(false)
      return
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (!isOpen) setIsOpen(true)
      else selectOption(options[activeIndex])
      return
    }
    if (!isOpen && !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) event.preventDefault()
    if (event.key === "ArrowDown") {
      setIsOpen(true)
      setActiveIndex((index) => (index + 1) % options.length)
    } else if (event.key === "ArrowUp") {
      setIsOpen(true)
      setActiveIndex((index) => (index - 1 + options.length) % options.length)
    } else if (event.key === "Home") {
      setIsOpen(true)
      setActiveIndex(0)
    } else if (event.key === "End") {
      setIsOpen(true)
      setActiveIndex(options.length - 1)
    }
  }

  return (
    <div
      className="relative"
      ref={ref}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false)
      }}
    >
      <button
        id={id}
        type="button"
        onClick={() => {
          setActiveIndex(Math.max(0, options.indexOf(value)))
          setIsOpen(!isOpen)
        }}
        onKeyDown={handleKeyDown}
        data-valid={!!value || undefined}
        role="combobox"
        aria-haspopup="listbox"
        aria-activedescendant={isOpen ? `${id}-option-${activeIndex}` : undefined}
        aria-invalid={Boolean(errorId)}
        aria-describedby={errorId}
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        className="flex w-full items-center justify-between gap-3 rounded-lg bg-card px-4 py-3 text-[1rem] font-medium text-foreground transition-colors outline-none"
        style={{
          color: value ? activeColor : placeholderColor,
        }}
      >
        <span className="truncate">{value || "Select a hub"}</span>
        <CaretDown
          weight="bold"
          aria-hidden="true"
          className={cn(
            "w-4 h-4 shrink-0 transition-transform duration-300",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
      </button>
      {isOpen && (
          <div id={`${id}-listbox`} role="listbox" aria-labelledby={id} onMouseDown={(event) => event.preventDefault()} className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-card shadow-xl">
          {options.map((opt) => {
            const color = getFormHubColor(opt, isDark)
            const isHovered = hoveredOption === opt
            return (
              <button
                key={opt}
                id={`${id}-option-${options.indexOf(opt)}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={value === opt}
                onClick={() => selectOption(opt)}
                onMouseEnter={() => setHoveredOption(opt)}
                onMouseLeave={() => setHoveredOption(null)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-left text-[1rem] font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                  activeIndex === options.indexOf(opt) && "bg-muted"
                )}
                style={{ color: isHovered ? color : undefined }}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
                <span className="truncate">{opt}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
} 
