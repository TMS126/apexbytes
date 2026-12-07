"use client"

import "@/app/faq-improvements.css"
import { Minus, Plus } from "@phosphor-icons/react"
import { FAQS } from "@/lib/faq-content"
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
        const questionId = `${answerId}-question`
        return (
          <div key={faq.question} className="abh-faq-item" data-keep-border>
            <h3 className="abh-faq-heading">
              <button id={questionId} type="button" onClick={() => setOpenIndex(isOpen ? null : index)} data-no-lift aria-expanded={isOpen} aria-controls={answerId} className="abh-faq-trigger abh-flat-control">
                <span className="abh-faq-question">
                  <span className="abh-faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span>{faq.question}</span>
                </span>
                {isOpen ? <Minus size={20} weight="regular" aria-hidden="true" /> : <Plus size={20} weight="regular" aria-hidden="true" />}
              </button>
            </h3>
            <div id={answerId} role="region" aria-labelledby={questionId} hidden={!isOpen}>
              <div className="abh-faq-answer">{faq.answer}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
