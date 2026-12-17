import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Field } from "./intake-types"

const rendered = vi.hoisted(() => ({
  entries: [] as Array<{ page: number; text: string; x: number; y: number }>,
}))

vi.mock("jspdf", () => ({
  jsPDF: class FakeJsPDF {
    private currentPage = 1
    private pageCount = 1

    setFillColor() {}
    rect() {}
    setTextColor() {}
    setFont() {}
    setFontSize() {}
    setDrawColor() {}
    setLineWidth() {}
    line() {}

    text(value: string | string[], x: number, y: number) {
      rendered.entries.push({
        page: this.currentPage,
        text: Array.isArray(value) ? value.join("\n") : value,
        x,
        y,
      })
    }

    splitTextToSize(value: string, width: number) {
      const charactersPerLine = Math.max(1, Math.floor(width / 2))
      const lines: string[] = []
      for (let index = 0; index < value.length; index += charactersPerLine) {
        lines.push(value.slice(index, index + charactersPerLine))
      }
      return lines
    }

    getTextWidth(value: string) {
      return value.length * 2
    }

    addPage() {
      this.pageCount += 1
      this.currentPage = this.pageCount
    }

    getNumberOfPages() {
      return this.pageCount
    }

    setPage(page: number) {
      this.currentPage = page
    }

    output() {
      return new Blob(["test PDF"])
    }
  },
}))

import { buildIntakePdf } from "./intake-pdf"

const field = (id: string, label: string, section: string, multiline = false): Field => ({
  id,
  label,
  placeholder: "",
  section,
  multiline,
})

beforeEach(() => {
  rendered.entries.length = 0
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("intake PDF printable fallback", () => {
  it("prints every wrapped line of a multiline answer", async () => {
    const fullAnswer = `${"Detailed client information ".repeat(40)}FINAL_ANSWER_MARKER`
    const result = await buildIntakePdf({
      values: { details: fullAnswer },
      serviceLabel: "Test service",
      hubTitle: "Test hub",
      fields: [field("details", "Details", "Request", true)],
      accent: [20, 90, 160],
    })

    expect(result.fillable).toBe(false)
    expect(rendered.entries.some((entry) => entry.text.includes("FINAL_ANSWER_MARKER"))).toBe(true)
  })

  it("keeps a new section heading with its field when a page break is needed", async () => {
    const fields = Array.from({ length: 18 }, (_, index) =>
      field(`primary-${index}`, `Primary field ${index}`, "Primary")
    )
    fields.push(field("continuation", "Continuation detail", "Continuation"))

    await buildIntakePdf({
      values: Object.fromEntries(fields.map((item) => [item.id, "Value"])),
      serviceLabel: "Test service",
      hubTitle: "Test hub",
      fields,
      accent: [20, 90, 160],
    })

    const heading = rendered.entries.find((entry) => entry.text === "Continuation")
    const label = rendered.entries.find((entry) => entry.text === "CONTINUATION DETAIL")

    expect(heading).toBeDefined()
    expect(label).toBeDefined()
    expect(heading?.page).toBe(label?.page)
    expect(heading!.y).toBeLessThan(label!.y)
  })
})
