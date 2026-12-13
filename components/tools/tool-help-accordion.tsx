"use client"

import "@/app/faq-improvements.css"
import { useId, useState } from "react"
import { CaretDown } from "@phosphor-icons/react"

type HelpItem = {
  question: string
  answer: string
}

export function ToolHelpAccordion({ title = "Tool help", items }: { title?: string; items: HelpItem[] }) {
  const instanceId = useId()
  const [openHelpIndex, setOpenHelpIndex] = useState<number | null>(null)

  return (
    <section className="abh-tool-help w-full px-4 pt-12 pb-16 md:px-8 md:pt-16" aria-labelledby={`${instanceId}-heading`}>
      <div className="abh-tool-help__frame abh-frame">
        <h2 id={`${instanceId}-heading`} className="abh-section-heading text-center">{title}</h2>
        <div className="abh-tool-help__list">
          {items.map((item, index) => {
            const isOpen = openHelpIndex === index
            const contentId = `${instanceId}-answer-${index}`
            const triggerId = `${contentId}-question`

            return (
              <div key={item.question} data-keep-border className={`abh-tool-help__item${isOpen ? " is-open" : ""}`}>
                <h3 className="abh-tool-help__item-heading">
                  <button
                    id={triggerId}
                    type="button"
                    onClick={() => setOpenHelpIndex((current) => (current === index ? null : index))}
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    className="abh-tool-help__trigger"
                  >
                    <span className="abh-tool-help__question">{item.question}</span>
                    <CaretDown
                      size={17}
                      weight="bold"
                      aria-hidden="true"
                      className={`abh-tool-help__icon${isOpen ? " is-open" : ""}`}
                    />
                  </button>
                </h3>
                <div
                  id={contentId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  hidden={!isOpen}
                  inert={!isOpen}
                  className="abh-tool-help__answer-wrap"
                >
                  <div className="abh-tool-help__answer">
                    <span className="abh-tool-help__answer-label">Answer</span>
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
