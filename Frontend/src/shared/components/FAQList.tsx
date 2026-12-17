import { useState } from 'react'

export type FAQ = { question: string; answer: string }

export function FAQList({ items }: { items: FAQ[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = index === openIndex
        const id = `faq-answer-${index}`
        return (
          <article
            className={`faq-item ${isOpen ? 'is-open' : ''}`}
            key={item.question}
          >
            <h3>
              <button
                aria-controls={id}
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                type="button"
              >
                {item.question}
                <span className="faq-icon" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </h3>
            <div className="faq-answer" hidden={!isOpen} id={id}>
              <p>{item.answer}</p>
            </div>
          </article>
        )
      })}
    </div>
  )
}
