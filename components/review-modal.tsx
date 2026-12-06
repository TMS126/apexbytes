// components/review-modal.tsx
"use client"

import { useId, useState } from "react"
import type { FormEvent, ReactElement } from "react"
import { CheckCircle, GoogleLogo, Star, X } from "@phosphor-icons/react"
import { usePathname } from "next/navigation"
import { BIZ } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { ErrorAlert } from "@/components/ui/error-alert"
import { usePersistentDialog } from "@/hooks/use-persistent-dialog"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const MAX_REVIEW = 1200
const MIN_REVIEW = 10

/**
 * Collects a star rating and review on-site, copies the words, then hands the
 * visitor to the real Google Business Profile review form. Google does not
 * allow pre-filled review text, so the copy step is the honest bridge.
 */
export function ReviewModal({ trigger }: { trigger?: ReactElement }) {
  const pathname = usePathname()
  const [open, setOpen] = usePersistentDialog(`review:${pathname}`)
  const [rating, setRating] = useState(0)
  const [name, setName] = useState("")
  const [comment, setComment] = useState("")
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const commentId = useId()
  const nameId = useId()
  const errorId = useId()

  function reset() {
    setRating(0)
    setName("")
    setComment("")
    setError("")
    setCopied(false)
    setSent(false)
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) reset()
  }

  function validate() {
    if (rating < 1) return "Choose a star rating first."
    if (comment.trim().length < MIN_REVIEW) return `Write at least ${MIN_REVIEW} characters so your review is useful.`
    return ""
  }

  async function copyReview(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = validate()
    if (message) {
      setError(message)
      setSent(false)
      return
    }

    const text = `${comment.trim()}${name.trim() ? `\n\n— ${name.trim()}` : ""}`
    setError("")
    setSent(true)
    // Copy and open Google while still inside the click gesture. The visible
    // fallback link covers pop-up blockers and repeat visits.
    void copyReview(text)
    window.open(BIZ.googleReviewUrl, "_blank", "noopener,noreferrer")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <button type="button" className="abh-site-cta inline-flex h-12 w-[190px] shrink-0 items-center justify-center gap-2 px-5 text-sm font-medium">
            <Star size={17} weight="regular" aria-hidden="true" />
            Leave a review
          </button>
        )}
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        overlayClassName="z-[10050] bg-black/60 backdrop-blur-[2px]"
        className="z-[10051] max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-[560px] overflow-y-auto rounded-lg border-border bg-background p-0 shadow-[0_28px_80px_rgba(0,0,0,0.32)]"
      >
        <DialogClose
          aria-label="Close review form"
          className="abh-close-chip absolute right-4 top-4 z-10 flex size-8 items-center justify-center rounded-full"
        >
          <X size={15} weight="regular" aria-hidden="true" />
        </DialogClose>

        <div className="p-5 pr-14 sm:p-7 sm:pr-16">
          <DialogHeader className="text-left">
            <p className="abh-eyebrow">Your experience</p>
            <DialogTitle className="mt-1 font-heading text-2xl font-medium tracking-tight">
              Leave a review
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Write it here and choose your stars. We will copy your words, then open the real Google Business Profile review form so you can post it there.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Your rating</legend>
              <div className="mt-2 flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                {Array.from({ length: 5 }).map((_, index) => {
                  const value = index + 1
                  const selected = value <= rating
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value === 1 ? "" : "s"}`}
                      data-no-pill
                      onClick={() => {
                        setRating(value)
                        if (error.startsWith("Choose a star")) setError("")
                      }}
                      className="flex size-9 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-orange)]"
                    >
                      <Star
                        size={27}
                        weight={selected ? "fill" : "regular"}
                        className={cn(
                          "transition-colors duration-150",
                          selected ? "text-[var(--brand-orange)]" : "text-muted-foreground/40 hover:text-[var(--brand-orange)]"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  )
                })}
                <span className="ml-1.5 shrink-0 whitespace-nowrap text-sm font-medium text-muted-foreground" aria-live="polite">
                  {rating ? `${rating}/5` : "Choose 1–5"}
                </span>
              </div>
            </fieldset>

            <div>
              <label htmlFor={commentId} className="text-sm font-medium text-foreground">
                Your review <span aria-hidden="true">*</span>
              </label>
              <textarea
                id={commentId}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value.slice(0, MAX_REVIEW))
                  if (error) setError("")
                }}
                rows={5}
                maxLength={MAX_REVIEW}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? errorId : undefined}
                placeholder="What did you get done, and how was the service?"
                className="mt-1 w-full resize-y px-1 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none"
              />
              <div className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span>Be specific and kind — it helps the next person.</span>
                <span>{comment.length}/{MAX_REVIEW}</span>
              </div>
            </div>

            <div>
              <label htmlFor={nameId} className="text-sm font-medium text-foreground">
                First name <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input
                id={nameId}
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 60))}
                maxLength={60}
                autoComplete="given-name"
                placeholder="How should we address you?"
                className="mt-1 w-full px-1 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none"
              />
            </div>

            {error && <ErrorAlert id={errorId} variant="compact">{error}</ErrorAlert>}

            {sent && (
              <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground" role="status">
                <p className="flex items-start gap-2 font-medium">
                  <CheckCircle size={18} weight="regular" className="mt-0.5 shrink-0 text-[var(--brand-green)]" aria-hidden="true" />
                  {copied ? "Your review is copied." : "Your review is ready."}
                </p>
                <p className="mt-1.5 text-muted-foreground">
                  Paste it into the Google review box, choose {rating} star{rating === 1 ? "" : "s"}, and post. If the tab did not open, use the button below.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="submit"
                className="abh-site-cta inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium"
              >
                <GoogleLogo size={17} weight="regular" aria-hidden="true" />
                {sent ? "Copy again" : "Copy review & open Google"}
              </button>
              <a
                href={BIZ.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="abh-site-cta-secondary inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium"
              >
                Open Google reviews
              </a>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              This form does not publish anything by itself. Google opens in a new tab, where you confirm your rating and post the review. Your words stay on your device until you paste them.
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
