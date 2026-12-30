// components/contact-page.tsx
"use client"

import { EditorialScrollCue } from "@/components/editorial-scroll-cue"
import { useState, useEffect, useRef, Suspense } from "react"
import { useMounted } from "@/hooks/use-mounted"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import { DownloadSimple, AddressBook, Clock, Sparkle, WhatsappLogo, FacebookLogo, Phone, EnvelopeSimple, Copy, Check, ClipboardText, ReadCvLogo, Star, X } from "@phosphor-icons/react"
import { BRAND, BIZ, CONTACT_LINKS, HOURS, waChatLink } from "@/lib/brand"
import { SITE_QR } from "@/lib/site-qr"
import { cn } from "@/lib/utils"
import { ScrollBounce } from "@/components/scroll-bounce"
import { FORM_HUB_KEYS, CONTACT_GREY, downloadBusinessVCard } from "@/lib/contact-data"
import { FAQAccordion } from "@/components/contact/faq-accordion"
import { HubSelect } from "@/components/contact/hub-select"
import { FieldErrorTooltip } from "@/components/contact/field-error-tooltip"
import { ReviewModal } from "@/components/review-modal"
import { withStatusPrefix } from "@/lib/sa-time"
import { BusinessHoursStatus } from "@/components/contact/business-hours-status"

const CONTACT_ICONS: Record<string, React.ElementType> = {
  "WhatsApp Us": WhatsappLogo,
  "Facebook": FacebookLogo,
  "Call Us": Phone,
  "Email Us": EnvelopeSimple,
}

const COPYABLE_TITLES = new Set(["Call Us", "WhatsApp Us"])
const GRID_CONTACT_LINKS = [
  ...CONTACT_LINKS.filter((c) => c.title !== "Visit Us"),
  { title: "Facebook", value: "ApexBytesHub", href: BIZ.facebookUrl },
]
const SCROLL_MARGIN = { scrollMarginTop: "calc(var(--nav-h, 74px) + 1rem)" }

const LocationMap = dynamic(
  () => import("@/components/contact/location-map").then((module) => module.LocationMap),
  { ssr: false },
)

const QUICK_LINKS = [
  { id: "contact-hours", label: "Hours" },
  { id: "contact-map", label: "Map" },
  { id: "contact-form", label: "Form" },
  { id: "contact-faq", label: "FAQ" },
]

function ContactPageInner() {
  const searchParams = useSearchParams()
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const isDark = mounted && resolvedTheme === "dark"
  const greyColor = isDark ? CONTACT_GREY.dark : CONTACT_GREY.light
  const contactQrAsset = SITE_QR

  const [formData, setFormData] = useState({ name: "", phone: "", service: "", message: "" })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [vcardDone, setVcardDone] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<string | null>(null)
  const [prefilled, setPrefilled] = useState(false)
  const [copiedTitle, setCopiedTitle] = useState<string | null>(null)
  const [cardPreviewPinned, setCardPreviewPinned] = useState(false)
  const [contactTextEntryFocused, setContactTextEntryFocused] = useState(false)
  const formCardRef = useRef<HTMLDivElement>(null)
  const cardPreviewOpen = cardPreviewPinned
  const serviceError = touched.service && !formData.service
useEffect(() => {
    if (!vcardDone) return
    const id = window.setTimeout(() => setVcardDone(false), 3000)
    return () => window.clearTimeout(id)
  }, [vcardDone])
  useEffect(() => {
    if (!copiedTitle) return
    const id = window.setTimeout(() => setCopiedTitle(null), 1800)
    return () => window.clearTimeout(id)
  }, [copiedTitle])
  useEffect(() => {
    const serviceParam = searchParams.get("service")
    const messageParam = searchParams.get("message")
    if (!serviceParam && !messageParam) return

    const frame = requestAnimationFrame(() => {
      setFormData((prev) => ({
        ...prev,
        service: serviceParam && Object.prototype.hasOwnProperty.call(FORM_HUB_KEYS, serviceParam) ? serviceParam : prev.service,
        message: messageParam ? messageParam.slice(0, 1000) : prev.message,
      }))
      setPrefilled(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [searchParams])

  useEffect(() => {
    if (!prefilled || !mounted) return
    const id = requestAnimationFrame(() => {
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    })
    return () => {
      cancelAnimationFrame(id)
    }
  }, [prefilled, mounted])

  useEffect(() => {
    const isContactEditor = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false
      return Boolean(target.closest("#contact-form")) && target.matches("input, textarea, select, [contenteditable='true']")
    }
    const syncFocus = (target: EventTarget | null = document.activeElement) => {
      setContactTextEntryFocused(isContactEditor(target))
    }
    const onFocusIn = (event: FocusEvent) => syncFocus(event.target)
    const onFocusOut = () => window.requestAnimationFrame(() => syncFocus())

    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    return () => {
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
    }
  }, [])

  const isNameValid = (val: string) => val.trim().length >= 2
  const isPhoneValid = (val: string) => {
    const normalized = val.trim()
    const digits = normalized.replace(/\D/g, "")
    return /^[+0-9().\s-]+$/.test(normalized) && (!normalized.includes("+") || normalized.startsWith("+")) && digits.length >= 9 && digits.length <= 15
  }
  const isMessageValid = (val: string) => val.trim().length >= 5
  const isFormValid = isNameValid(formData.name) && isPhoneValid(formData.phone) && isMessageValid(formData.message) && formData.service

const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isFormValid) {
      setTouched({ name: true, phone: true, service: true, message: true })
      setSubmitStatus(null)
      const firstInvalid = !isNameValid(formData.name) ? "name"
        : !isPhoneValid(formData.phone) ? "phone"
        : !formData.service ? "service"
        : "message"
      document.getElementById(`contact-${firstInvalid}`)?.focus()
      return
    }
    const serviceLine = formData.service.startsWith("Not Sure")
      ? "I'm not sure which service I need yet — could you help me figure it out?"
      : `I'm interested in your ${formData.service}.`
    const rawMsg = `Hi ${BIZ.name}! My name is ${formData.name.trim()}. ${serviceLine} \n\nMessage: ${formData.message.trim()}`
    const msg = withStatusPrefix(rawMsg)
    // `noopener` makes window.open() return null even when the tab opens.
    // Open first so popup blocking is detectable, then sever the opener.
    const handoff = window.open(`https://wa.me/${BIZ.whatsappPhoneE164.replace("+", "")}?text=${encodeURIComponent(msg)}`, "_blank")
    if (handoff) handoff.opener = null
    setSubmitStatus(handoff ? "WhatsApp opened with your message ready to send." : "Your browser blocked WhatsApp. Please allow pop-ups or contact us directly using the details above.")
  }

  const handleVCard = () => {
    downloadBusinessVCard()
    setVcardDone(true)
    
  }

  const handleCopy = async (title: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedTitle(title)
      
    } catch {
      // Clipboard API can be denied (permissions/insecure context) — the
      // "copied" state just won't show; nothing else to do here.
    }
  }

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0" data-service-category="Contact page">
      <section className="abh-editorial-hero">
        <div className="max-w-[980px] mx-auto">
          <ScrollBounce>
            <h1 className="abh-page-title mb-3">Contact Us</h1>
          </ScrollBounce>
          <p className="abh-tagline max-w-xl mx-auto text-center">We&apos;re here and ready to help — reach out any way you prefer.</p>
          <div className="abh-divider" />
            <EditorialScrollCue />
        </div>
      </section>

      <ScrollBounce delay={0.04}>
        <div className="abh-layout-container pb-8">
          <div className="abh-layout-container__inner flex items-center justify-center gap-2 flex-wrap">
            {QUICK_LINKS.map((q) => (
              <button
                key={q.id}
                onClick={() => scrollToSection(q.id)}
                data-pill
                className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:border-brand-blue hover:text-brand-blue dark:hover:text-brand-light-blue dark:hover:border-brand-light-blue active:scale-95"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </ScrollBounce>

      <ScrollBounce delay={0.06}>
        <section className="abh-layout-container pb-10" aria-labelledby="contact-quick-start">
            <div className="abh-card flex flex-col gap-4 p-5 md:p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground" aria-hidden="true">
                <ClipboardText size={20} />
              </span>
              <div>
                <p className="abh-eyebrow">Before you message</p>
                <h2 id="contact-quick-start" className="mt-1 font-heading text-xl font-medium tracking-tight text-foreground">Send the right details first.</h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Use the service intake form or build your CV online. For e-services, bring your supporting documents and enter passwords or one-time codes yourself; never send them over WhatsApp.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              <Link href="/tools/intake-form" className="abh-site-cta-secondary inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                <ClipboardText size={15} aria-hidden="true" />
                Service intake
              </Link>
              <Link href="/tools/cv-writing" className="abh-site-cta-secondary inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                <ReadCvLogo size={15} aria-hidden="true" />
                CV Writer
              </Link>
            </div>
          </div>
        </section>
      </ScrollBounce>

      <section className="abh-layout-container pb-16">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4">

            {/* Card minimization: kept — one of the page's three
                structural panels forming the layout, not a lone singleton. */}
            <ScrollBounce className="h-full">
                <div className="abh-card p-5 md:p-8">
                	<div className="text-center mb-5">
                 	 <h2 className="abh-card-heading mb-1">Get In Touch</h2>
                 	 <p className="abh-body">WhatsApp, call, email or visit us at {BIZ.address}.</p>
                </div>

                <div className="abh-contact-method-grid grid w-full grid-cols-2 items-stretch gap-2 sm:grid-cols-4 sm:gap-3">
                  {GRID_CONTACT_LINKS.map((c, index) => {
                    const Icon = CONTACT_ICONS[c.title] ?? Phone
                    const isCopyable = COPYABLE_TITLES.has(c.title)
                    const justCopied = copiedTitle === c.title
                    return (
                      <ScrollBounce key={c.title} delay={index * 0.08} className="h-full">
                        <div className="abh-contact-method relative h-full min-w-0">
                          <a
                            href={c.href}
                            target={c.href.startsWith("http") ? "_blank" : undefined}
                            rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                            aria-label={`${c.title}: ${c.value}`}
                            data-card
                            className="abh-contact-link abh-interactive-card group flex min-h-[112px] h-full flex-col items-center justify-center gap-2 rounded-lg p-3 text-center text-muted-foreground transition-all duration-200 hover:text-foreground active:scale-[0.97] sm:p-4"
                          >
                            <span className="abh-contact-icon-details-wrap relative inline-flex items-center justify-center">
                              <Icon size={34} weight="regular" aria-hidden="true" className="text-current transition-colors duration-200" />
                              <span
                                data-hover-border
                                className="abh-contact-tip abh-tooltip-surface pointer-events-none absolute left-1/2 top-[calc(100%+0.45rem)] z-20 w-max px-2.5 py-1.5 text-center text-[0.68rem] leading-snug"
                              >
                                <span className="block font-medium text-foreground">{c.title}</span>
                                <span className="block whitespace-nowrap text-muted-foreground">{c.value}</span>
                              </span>
                            </span>
                            <span className="sr-only">{c.value}</span>
                          </a>
                          {isCopyable && (
                            <button
                              type="button"
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCopy(c.title, c.value) }}
                              aria-label={justCopied ? `${c.title} copied` : `Copy ${c.title.toLowerCase()}`}
                              className="abh-contact-copy absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center bg-muted dark:bg-secondary text-muted-foreground hover:text-foreground transition-all active:scale-90"
                            >
                              {justCopied ? <Check size={12} weight="bold" style={{ color: BRAND.green }} /> : <Copy size={12} weight="bold" />}
                            </button>
                          )}
                        </div>
                      </ScrollBounce>
                    )
                  })}
                </div>

                <p className="abh-muted flex items-center justify-center gap-1.5 mt-4 text-sm">
                  <Clock size={13} weight="bold" aria-hidden="true" />
                  {HOURS.responseTime}
                </p>

                <div className="mt-5 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center sm:gap-5">
                  <div className="abh-qr-panel size-[220px] justify-self-center sm:justify-self-start">
                    <Image
                      src={contactQrAsset.src}
                      alt={`QR code to ${contactQrAsset.platform} for ${BIZ.name}`}
                      title={`Scan to ${contactQrAsset.reason}`}
                      width={210}
                      height={210}
                      className="size-[210px] object-contain"
                    />
                  </div>
                  <div className="min-w-0 text-center sm:text-left">
                    <p className="text-base font-semibold text-foreground">Scan to {contactQrAsset.reason}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{contactQrAsset.detail}</p>
                  </div>
                </div>

                <div className="mt-4 border-t border-border/70 pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <AddressBook size={20} weight="regular" aria-hidden="true" style={{ color: greyColor }} />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => setCardPreviewPinned((current) => !current)}
                          aria-expanded={cardPreviewOpen}
                          aria-controls="contact-card-preview"
                          className="abh-contact-save-control text-left text-lg font-normal text-foreground"
                        >
                          Save Our Contact
                        </button>
                        <p className="abh-muted truncate">Add {BIZ.name} to your phone</p>
                      </div>
                    </div>
                    {!cardPreviewOpen && (
                      <button onClick={handleVCard} aria-label={vcardDone ? "Contact saved" : "Download contact card"} className="abh-btn-primary shrink-0 px-4 py-2.5 font-medium">
                        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                        <span className="abh-action-underline">{vcardDone ? "Saved!" : "Download"}</span>
                      </button>
                    )}
                  </div>

                  {cardPreviewOpen && (
                    <div id="contact-card-preview" className="mt-4 rounded-lg border border-border bg-background/60 p-3">
                      <div className="relative overflow-hidden rounded-lg">
                        <Image
                          src="/abbc.webp"
                          alt="ApexBytesHub business card, front and back"
                          width={1280}
                          height={960}
                          sizes="(max-width: 768px) 90vw, 420px"
                          className="h-auto w-full"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCardPreviewPinned(false)
                          }}
                          aria-label="Close contact card preview"
                          className="abh-close-chip absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground"
                        >
                          <X size={14} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Front and back of our card. The vCard saves the current phone, email and address to your contacts.
                        </p>
                        <button onClick={handleVCard} aria-label={vcardDone ? "Contact saved" : "Download contact card"} className="abh-btn-primary shrink-0 px-4 py-2.5 font-medium">
                          <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                          <span className="abh-action-underline">{vcardDone ? "Saved!" : "Download contact"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </ScrollBounce>

             <ScrollBounce delay={0.06} className="flex-1">
              <section id="contact-hours" className="abh-card h-full p-5 md:p-8" style={SCROLL_MARGIN} aria-labelledby="contact-hours-heading">

			  <div className="flex items-start gap-3">
                  <Clock size={22} weight="regular" className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 id="contact-hours-heading" className="abh-card-heading mb-1">Business hours</h2>
                    <p className="mb-4 text-sm text-muted-foreground">Walk in or message us during the hours below.</p>
                    <div className="grid gap-3">
                      <div className="rounded-lg border border-border/70 bg-card/35 px-4 py-3.5">
                        <div className="abh-contact-hours-axis grid gap-1.5 lg:items-center lg:gap-6">
                          <span className="text-base font-semibold leading-snug text-foreground">{HOURS.printAndDoc.label}</span>
                          <span className="text-base leading-7 text-muted-foreground lg:text-right">{HOURS.printAndDoc.hours}</span>
                        </div>
                        <p className="mt-2 border-t border-border/60 pt-2 text-sm leading-6 text-muted-foreground">{HOURS.printAndDoc.note}</p>
                      </div>
                      <div className="rounded-lg border border-border/70 bg-card/35 px-4 py-3.5">
                        <div className="abh-contact-hours-axis grid gap-2 lg:items-start lg:gap-6">
                          <span className="text-base font-semibold leading-snug text-foreground">{HOURS.techDesignEservice.label}</span>
                          <div className="space-y-1 text-base leading-7 text-muted-foreground lg:text-right">
                            {HOURS.techDesignEservice.lines.map((line) => <p key={line}>{line}</p>)}
                          </div>
                        </div>
                        <p className="mt-2 border-t border-border/60 pt-2 text-sm leading-6 text-muted-foreground">{HOURS.techDesignEservice.note}</p>
                      </div>
                    </div>
                    <BusinessHoursStatus />
                  </div>
                </div>
              </section>
            </ScrollBounce>

          </div>

          <ScrollBounce delay={0.2} className="h-full min-w-0">
             <div className="flex h-full min-w-0 flex-col gap-4">
              <div id="contact-form" ref={formCardRef} className="abh-card flex flex-col rounded-lg p-5 md:p-8" style={SCROLL_MARGIN}>
			  <h2 className="abh-card-heading mb-2">Send a Message</h2>
              {prefilled && (
                <p className="flex items-center gap-1.5 text-[0.84rem] font-medium mb-4" style={{ color: greyColor }}>
                  <Sparkle size={14} weight="regular" aria-hidden="true" />
                  Prefilled from the gallery — feel free to edit before sending
                </p>
              )}
            <form noValidate onSubmit={handleSubmit} className={cn("flex flex-col gap-4", !prefilled && "mt-4")}>

                {[
                  { label: "Your Name", type: "text", key: "name", validate: isNameValid, error: "Name too short" },
                  { label: "Phone Number", type: "tel", key: "phone", validate: isPhoneValid, error: "Invalid phone number" },
                ].map((f) => {
                  const rawValue = formData[f.key as keyof typeof formData]
                  const err = touched[f.key] && !f.validate(rawValue)
                  const errMessage = !rawValue.trim() ? "This field is required." : f.error
                  return (
                    <div key={f.key}>
                      <label htmlFor={`contact-${f.key}`} className="abh-label block mb-1.5">{f.label}</label>
                      <input
                        id={`contact-${f.key}`}
                        type={f.type}
                        value={rawValue}
                        aria-invalid={err}
                        data-valid={f.validate(rawValue) || undefined}
                        aria-describedby={err ? `contact-${f.key}-error` : undefined}
                        maxLength={f.key === "name" ? 80 : 25}
                        className="w-full rounded-lg bg-card px-4 py-3 text-base font-normal text-foreground transition-colors outline-none placeholder:text-muted-foreground"
                        onBlur={() => setTouched((prev) => ({ ...prev, [f.key]: true }))}
                        onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      />
                      {err && <FieldErrorTooltip id={`contact-${f.key}-error`} message={errMessage} />}
                    </div>
                  )
                })}

                <div>
                  <label htmlFor="contact-service" className="abh-label block mb-1.5">Service Needed</label>
					<HubSelect
				    id="contact-service"
				    value={formData.service}
				    onChange={(val) => setFormData((prev) => ({ ...prev, service: val }))}
				    errorId={serviceError ? "contact-service-error" : undefined}
				    />
				{serviceError && <FieldErrorTooltip id="contact-service-error" message="Please choose a hub." />}
				</div>

                <div className="flex flex-col">
                  <label htmlFor="contact-message" className="abh-label block mb-1.5">Your Message</label>
                  <div className="rounded-lg">
                    <textarea
                      id="contact-message"
                      aria-invalid={touched.message && !isMessageValid(formData.message)}
                      data-valid={isMessageValid(formData.message) || undefined}
                      aria-describedby={touched.message && !isMessageValid(formData.message) ? "contact-message-error" : undefined}
                      maxLength={1000}
                      className="w-full rounded-lg bg-card px-4 py-3 text-base font-normal text-foreground transition-colors outline-none resize-none placeholder:text-muted-foreground"
                      rows={4}
                      value={formData.message}
                      onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}

                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>
                  {touched.message && !isMessageValid(formData.message) && (
                    <FieldErrorTooltip id="contact-message-error" message={!formData.message.trim() ? "This field is required." : "Message too short"} />
                  )}
                </div>

                <button type="submit" data-lead-method={isFormValid ? "whatsapp" : undefined} data-service-category={formData.service || "general"} className="abh-wa-btn mt-2 w-full py-4 shadow-lg">

                  <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                  Send via WhatsApp
                </button>
                {submitStatus && <p role="status" className="mt-3 text-center text-sm text-muted-foreground">{submitStatus}</p>}
             </form>
              </div>
              <div className="abh-card flex items-center justify-between gap-4 rounded-lg p-5 md:px-8">
				  <p className="text-sm leading-6 text-muted-foreground">Prefer a quick conversation? Message us directly and we’ll help you choose the right service.</p>
                <a href={waChatLink()} target="_blank" rel="noopener noreferrer" className="abh-flat-control shrink-0 text-sm font-semibold">WhatsApp us</a>
              </div>
                <ScrollBounce delay={0.1} className="flex-1">
                <div className="abh-card h-full overflow-hidden rounded-lg" id="contact-map" style={SCROLL_MARGIN}>
				<LocationMap />
                </div>
              </ScrollBounce>
            </div>
          </ScrollBounce>
        </div>
      </section>

      <div id="contact-faq" style={SCROLL_MARGIN}>
        <FAQAccordion />
      </div>

      <section className="abh-layout-container pb-16 pt-10" aria-labelledby="contact-review-heading">
        <div className="abh-card flex flex-col items-center gap-3 rounded-lg p-5 text-center md:p-8">          <div className="flex items-center gap-1 text-[var(--brand-orange)]" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} size={17} weight="fill" />
            ))}
          </div>
          <h2 id="contact-review-heading" className="font-heading text-2xl font-medium tracking-tight text-foreground">
            Worked with us?
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            A short review helps the next person in Bothaville and Kgotsong know what to expect. Write it here, then post it to our Google Business Profile.
          </p>
          <ReviewModal
            trigger={
              <button type="button" className="abh-site-cta mt-1 inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium">
                <Star size={17} weight="fill" aria-hidden="true" />
                Leave a review
              </button>
            }
          />
        </div>
      </section>

      {!contactTextEntryFocused && (
        <div className="abh-contact-mobile-whatsapp-bar md:hidden fixed bottom-0 inset-x-0 z-[9985] px-4 pt-2 bg-gradient-to-t from-background via-background to-transparent" style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)" }}>
          <a href={waChatLink()} target="_blank" rel="noopener noreferrer" className="abh-wa-btn w-full py-3.5 shadow-lg">
            <WhatsappLogo size={20} weight="fill" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>
      )}

    </div>
  )
}

function ContactSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <section className="abh-editorial-hero">
        <div className="abh-layout-container text-center">
          <h1 className="abh-page-title mb-3">Contact Us</h1>
          <div className="abh-divider" />
        </div>
      </section>
    </div>
  )
}

export function ContactPage() {
  return (
    <Suspense fallback={<ContactSkeleton />}>
      <ContactPageInner />
    </Suspense>
  )
													  } 
