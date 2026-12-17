// components/tools/intake-pdf.ts
import { BIZ } from "@/lib/brand"
import { displayFieldValue, type Field } from "./intake-fields"
import { formatPickerValue } from "./date-picker"

type LooseField = Record<string, unknown>
type PdfWithForm = {
  AcroForm?: { TextField?: new () => LooseField }
  addField?: (field: LooseField) => void
}

export type IntakePdfInput = {
  values: Record<string, string>
  serviceLabel: string
  hubTitle: string
  fields: Field[]
  /** RGB 0-255 used for the header band and field box accents. */
  accent: [number, number, number]
}

export type IntakePdfResult = { blob: Blob; fillable: boolean }

const REPLACEMENTS: Array<[RegExp, string]> = [
  [/[‘’]/g, "'"],
  [/[“”]/g, '"'],
  [/[–—]/g, "-"],
  [/…/g, "..."],
  [/•/g, "-"],
  [/\u00A0/g, " "],
]

/** jsPDF's built-in fonts only support Latin-1, so anything else becomes "?". */
function pdfSafe(text: string): string {
  let out = text
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement)
  return out.replace(/[^\n\x20-\x7E\xA1-\xFF]/g, "?")
}

function valueText(field: Field, values: Record<string, string>): string {
  const raw = values[field.id] ?? ""
  if (field.type === "date") return formatPickerValue(raw, "day")
  return displayFieldValue(raw)
}

/** A row of fields as the printed layout will lay them out: one full-width
 *  field, or two short fields side by side — mirroring the boxed, two-up
 *  layout of a typical printed intake form. Never pairs across a section
 *  change or a multiline field. */
type Row = { kind: "full"; field: Field } | { kind: "pair"; left: Field; right: Field }

function buildRows(fields: Field[]): Row[] {
  const rows: Row[] = []
  let pending: Field | null = null
  let lastSection: string | undefined
  const flushPending = () => {
    if (pending) {
      rows.push({ kind: "full", field: pending })
      pending = null
    }
  }
  fields.forEach((field) => {
    if (field.section !== undefined && field.section !== lastSection) {
      flushPending()
      lastSection = field.section
    }
    if (field.multiline) {
      flushPending()
      rows.push({ kind: "full", field })
      return
    }
    if (pending) {
      rows.push({ kind: "pair", left: pending, right: field })
      pending = null
    } else {
      pending = field
    }
  })
  flushPending()
  return rows
}

async function render(input: IntakePdfInput, fillable: boolean): Promise<Blob> {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a4" })
  const form = pdf as unknown as PdfWithForm
  const TextField = fillable ? form.AcroForm?.TextField : undefined
  if (fillable && (!TextField || typeof form.addField !== "function")) {
    throw new Error("PDF form fields are not available in this jsPDF build")
  }

  const pageWidth = 210
  const left = 18
  const fieldWidth = pageWidth - left * 2
  const gap = 8
  const halfWidth = (fieldWidth - gap) / 2
  const accent = input.accent
  let y = 0
  let lastSection = ""

  const drawHeader = () => {
    pdf.setFillColor(accent[0], accent[1], accent[2])
    pdf.rect(0, 0, pageWidth, 32, "F")
    pdf.setTextColor(255, 255, 255)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8)
    pdf.text(pdfSafe(`${BIZ.name.toUpperCase()}  -  ${input.hubTitle.toUpperCase()}`), left, 9)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(15)
    pdf.text(pdfSafe(input.serviceLabel), left, 18)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8.5)
    const contactLine = pdfSafe(`WhatsApp ${BIZ.whatsappPhone}  /  Call ${BIZ.callPhone}`)
    pdf.text(contactLine, pageWidth - left - pdf.getTextWidth(contactLine), 26)
    pdf.setTextColor(30, 41, 59)
    y = 42
    lastSection = ""
  }

  const drawFooterStrip = () => {
    const footerY = 290
    pdf.setDrawColor(accent[0], accent[1], accent[2])
    pdf.setLineWidth(0.3)
    pdf.line(left, footerY - 4, pageWidth - left, footerY - 4)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(7.5)
    pdf.setTextColor(100, 110, 125)
    pdf.text(pdfSafe(`${BIZ.name} - ${BIZ.tagline}`), left, footerY)
    const right = pdfSafe(input.serviceLabel)
    pdf.text(right, pageWidth - left - pdf.getTextWidth(right), footerY)
    pdf.setTextColor(30, 41, 59)
  }

  const ensureSpace = (height: number) => {
    if (y + height > 272) {
      pdf.addPage()
      pdf.setFillColor(accent[0], accent[1], accent[2])
      pdf.rect(0, 0, pageWidth, 5, "F")
      pdf.setFont("helvetica", "italic")
      pdf.setFontSize(8)
      pdf.setTextColor(100, 110, 125)
      pdf.text(pdfSafe(`${input.serviceLabel} - continued`), left, 14)
      pdf.setTextColor(30, 41, 59)
      y = 22
      lastSection = ""
    }
  }

  drawHeader()

  const drawSectionHeading = (section?: string) => {
    if (section && section !== lastSection) {
      ensureSpace(14)
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(10)
      pdf.setTextColor(accent[0], accent[1], accent[2])
      pdf.text(pdfSafe(section), left, y)
      pdf.setTextColor(30, 41, 59)
      y += 6
      lastSection = section
    }
  }

  let fieldIndex = 0
  const drawFieldBox = (x: number, boxTop: number, width: number, height: number, field: Field) => {
    const index = fieldIndex++
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(7.3)
    pdf.setTextColor(70, 80, 95)
    pdf.text(pdfSafe(`${field.label.toUpperCase()}${field.required ? " *" : ""}`), x, boxTop)
    const boxY = boxTop + 2
    pdf.setDrawColor(190, 198, 208)
    pdf.setLineWidth(0.25)
    pdf.rect(x, boxY, width, height)

    const text = pdfSafe(valueText(field, input.values))
    if (TextField && form.addField) {
      const formField = new TextField()
      formField.fieldName = `intake_${index}_${field.id}`
      formField.x = x
      formField.y = boxY
      formField.width = width
      formField.height = height
      formField.fontName = "helvetica"
      formField.fontSize = 9
      formField.required = Boolean(field.required)
      formField.multiline = Boolean(field.multiline)
      formField.value = text
      formField.defaultValue = text
      form.addField(formField)
    } else {
      pdf.setTextColor(20, 30, 45)
      pdf.setFontSize(9)
      const lines = pdf.splitTextToSize(text || " ", width - 4) as string[]
      pdf.text(lines, x + 2, boxY + 5.5)
    }
    pdf.setTextColor(30, 41, 59)
  }

  const fieldBoxHeight = (field: Field, width: number) => {
    if (!field.multiline) return 10
    pdf.setFontSize(9)
    const text = pdfSafe(valueText(field, input.values))
    const lines = pdf.splitTextToSize(text || " ", width - 4) as string[]
    return Math.max(20, 6 + lines.length * 4)
  }

  // Empty, editable box for the client's signature and the date. Only added in
  // the fillable PDF; the printable fallback keeps the plain boxes for a pen.
  const addBlankField = (name: string, x: number, boxY: number, width: number, height: number) => {
    if (!TextField || !form.addField) return
    const formField = new TextField()
    formField.fieldName = name
    formField.x = x
    formField.y = boxY
    formField.width = width
    formField.height = height
    formField.fontName = "helvetica"
    formField.fontSize = 10
    formField.required = false
    formField.multiline = false
    formField.value = ""
    formField.defaultValue = ""
    form.addField(formField)
  }

  const rows = buildRows(input.fields)
  rows.forEach((row) => {
    if (row.kind === "full") {
      const height = fieldBoxHeight(row.field, fieldWidth)
      const headingHeight = row.field.section && row.field.section !== lastSection ? 14 : 0
      ensureSpace(height + 12 + headingHeight)
      drawSectionHeading(row.field.section)
      drawFieldBox(left, y, fieldWidth, height, row.field)
      y += height + 12
    } else {
      const height = 10
      const headingHeight = row.left.section && row.left.section !== lastSection ? 14 : 0
      ensureSpace(height + 12 + headingHeight)
      drawSectionHeading(row.left.section)
      drawFieldBox(left, y, halfWidth, height, row.left)
      drawFieldBox(left + halfWidth + gap, y, halfWidth, height, row.right)
      y += height + 12
    }
  })

  // Generic sign-off, printed on every form regardless of what the service's
  // own field schema includes — matches the authorisation/signature block on
  // a typical printed intake form.
  ensureSpace(34)
  pdf.setFillColor(246, 248, 250)
  pdf.rect(left, y, fieldWidth, 16, "F")
  pdf.setFont("helvetica", "italic")
  pdf.setFontSize(8)
  pdf.setTextColor(70, 80, 95)
  const declaration = pdf.splitTextToSize(
    "Client declaration: I confirm that the information provided on this form is accurate and that I am requesting this service from ApexBytesHub.",
    fieldWidth - 8
  ) as string[]
  pdf.text(declaration, left + 4, y + 6)
  pdf.setTextColor(30, 41, 59)
  y += 22
  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(7.3)
  pdf.setTextColor(70, 80, 95)
  pdf.text("CLIENT SIGNATURE", left, y)
  pdf.text("DATE", left + halfWidth + gap, y)
  pdf.setTextColor(30, 41, 59)
  pdf.setDrawColor(190, 198, 208)
  pdf.setLineWidth(0.25)
  pdf.rect(left, y + 2, halfWidth, 10)
  pdf.rect(left + halfWidth + gap, y + 2, halfWidth, 10)
  addBlankField("intake_client_signature", left, y + 2, halfWidth, 10)
  addBlankField("intake_client_date", left + halfWidth + gap, y + 2, halfWidth, 10)

  const pageCount = pdf.getNumberOfPages()
  for (let page = 1; page <= pageCount; page++) {
    pdf.setPage(page)
    drawFooterStrip()
  }

  return pdf.output("blob")
}

/**
 * Builds the intake PDF. Tries a fillable (AcroForm) PDF first; if that fails on this
 * device or jsPDF build, it falls back to a printable PDF with the same answers.
 */
export async function buildIntakePdf(input: IntakePdfInput): Promise<IntakePdfResult> {
  try {
    return { blob: await render(input, true), fillable: true }
  } catch (error) {
    console.error("Fillable PDF failed, building a printable PDF instead", error)
    return { blob: await render(input, false), fillable: false }
  }
      } 
