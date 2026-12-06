"use client"

import { Minus, Plus } from "@phosphor-icons/react"
import { FAQS } from "@/lib/brand"
import { useState } from "react"

interface FAQAccordionListProps {
  idPrefix: string
  defaultOpenIndex?: number | null
}

export function FAQAccordionList({ idPrefix, defaultOpenIndex = null }: FAQAccordionListProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex)

  return (
    <div className="abh-faq-list">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index
        const answerId = `${idPrefix}-${index}`

        return (
          <div key={index} className={isOpen ? "abh-faq-item abh-faq-item-open" : "abh-faq-item"} data-keep-border={isOpen ? true : undefined}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              data-no-lift
              data-faq-toggle
              aria-expanded={isOpen}
              aria-controls={answerId}
              aria-label={`${isOpen ? "Close" : "Open"} answer: ${faq.question}`}
              className="abh-faq-trigger abh-flat-control"
            >
              <h4 className="abh-faq-question">
                <span className="abh-faq-number">{String(index + 1).padStart(2, "0")}</span>
                <span>{faq.question}</span>
              </h4>
              <span className="abh-faq-toggle-icon" aria-hidden="true">
                {isOpen ? <Minus size={20} weight="regular" /> : <Plus size={20} weight="regular" />}
              </span>
            </button>
            <div id={answerId} role="region" aria-label={faq.question} aria-hidden={!isOpen} inert={!isOpen} className={isOpen ? "abh-faq-answer-wrap abh-faq-answer-wrap-open" : "abh-faq-answer-wrap"}>
              <div className="abh-faq-answer">{faq.answer}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
