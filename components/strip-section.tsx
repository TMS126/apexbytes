// components/strip-section.tsx
"use client"

import { Rocket, CurrencyDollar, HandHeart, MapPin, WhatsappLogo } from "@phosphor-icons/react"
import { WA, STRIP_ITEMS } from "@/lib/brand"
import { ScrollBounce } from "@/components/scroll-bounce"
import { EditorialActionPanel } from "@/components/editorial-action-panel"

export function StripSection() {
  return (
    <section aria-label="Why choose us" className="bg-background py-12 md:py-16 transition-colors duration-300">
      <div className="abh-layout-container">
        <ScrollBounce>
          <div className="text-center mb-10">
            <p className="abh-eyebrow mb-2">
              Why ApexBytesHub
            </p>
                        <h2 className="abh-section-heading mt-0 text-center">
              Fast, Friendly &amp; Local
            </h2>
          </div>
        </ScrollBounce>
        <div className="abh-layout-grid abh-layout-grid--strip items-stretch">
          {STRIP_ITEMS.map((item, index) => (
            <ScrollBounce key={index} delay={index * 0.08} className="h-full">
              <StripCard item={item} />
            </ScrollBounce>
          ))}
        </div>
      </div>
    </section>
  )
}

function StripCard({ item }: { item: (typeof STRIP_ITEMS)[number] }) {
  return (
        <div className="abh-card relative h-full p-5 md:p-6">
      <div className="relative z-10">
        <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl bg-transparent text-foreground">
          {item.iconName === "Rocket" && <Rocket weight="regular" className="w-6 h-6" aria-hidden="true" />}
          {item.iconName === "CurrencyDollar" && <CurrencyDollar weight="regular" className="w-6 h-6" aria-hidden="true" />}
          {item.iconName === "HandHeart" && <HandHeart weight="regular" className="w-6 h-6" aria-hidden="true" />}
          {item.iconName === "MapPin" && <MapPin weight="regular" className="w-6 h-6" aria-hidden="true" />}
        </div>
        <div>
          <h3 className="font-sans font-medium text-base mb-1 text-foreground">
            {item.title}
          </h3>
          <p className="text-base leading-relaxed text-muted-foreground">
            {item.desc}
          </p>
        </div>
      </div>
    </div>
  )
}

export function CtaBar({
  title,
  description,
  buttonText,
  buttonHref,
  onButtonClick,
  secondaryAction,
  badgeText = "Get In Touch",
  fullBleed = false,
}: {
  variant?: "default" | "flat"
  fullBleed?: boolean
  title: string
  description?: string
  buttonText: string
  buttonHref?: string
  onButtonClick?: () => void
  secondaryAction?: { label: string; href: string }
  /** Defaults to "Get In Touch"; pages can supply their own framing. */
  badgeText?: string
}) {
  return (
    <EditorialActionPanel
      ariaLabel="Call to action"
      badgeText={badgeText}
      title={title}
      description={description}
      fullBleed={fullBleed}
      actions={[
        {
          label: buttonText,
          href: buttonHref || WA.general,
          variant: "whatsapp",
          icon: <WhatsappLogo weight="fill" className="h-6 w-6 shrink-0" aria-hidden="true" />,
          onClick: onButtonClick,
        },
        ...(secondaryAction ? [{
          label: secondaryAction.label,
          href: secondaryAction.href,
          variant: "secondary" as const,
          icon: <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />,
        }] : []),
      ]}
    />
  )
}
