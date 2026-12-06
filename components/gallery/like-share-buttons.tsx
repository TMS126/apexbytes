// components/gallery/like-share-buttons.tsx
"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState } from "react"
import { ShareNetwork, Heart } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { BRAND } from "@/lib/brand"
import { ShareSheet } from "@/components/share/share-sheet"

// ── Share button ───────────────────────────────────────────────────────────
// Always opens the branded ApexBytesHub share sheet — never a bare clipboard
// copy or a direct OS share call.
export function ShareButton({ url, title, text }: { url: string; title: string; text?: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setOpen(true)
        }}
        aria-label="Share this project"
        aria-haspopup="dialog"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ backgroundColor: "color-mix(in srgb, var(--foreground) 8%, transparent)" }}
      >
        <ShareNetwork size={16} weight="regular" aria-hidden="true" />
      </button>
      <ShareSheet
        open={open}
        onClose={() => setOpen(false)}
        url={url}
        title={title}
        subtitle="Project"
        text={text ?? `Check out "${title}" from ApexBytesHub`}
      />
    </>
  )
}

// ── Like button ────────────────────────────────────────────────────────────
export function LikeButton({ liked, onToggle, context = "header" }: {
  liked: boolean
  onToggle: (e: React.MouseEvent) => void
  context?: "card" | "header"
}) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const blueColor = isDark ? BRAND.lightBlue : BRAND.blue

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={liked ? "Unlike this project" : "Like this project"}
      aria-pressed={liked}
      className={cn(
        "w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-[transform,opacity,background-color] active:scale-90 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        context === "card" && "bg-black/40 hover:bg-black/60"
      )}
      style={context === "header" ? { backgroundColor: `color-mix(in srgb, ${blueColor} 8%, transparent)`, color: blueColor } : undefined}
    >
      <Heart
        key={liked ? "liked" : "unliked"}
        size={16}
        weight={liked ? "fill" : "regular"}
        aria-hidden="true"
        className={cn(
          "animate-in zoom-in-50 duration-300",
          liked ? "text-red-600 dark:text-red-400" : context === "card" ? "text-white" : ""
        )}
      />
    </button>
  )
} 
