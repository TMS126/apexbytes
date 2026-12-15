import { describe, expect, it } from "vitest"
import { validateFields } from "./intake-validation"
import type { Field } from "./intake-types"

describe("intake field validation", () => {
  const numberField: Field = { id: "copies", label: "Copies", placeholder: "e.g. 1", type: "number", required: true }

  it("requires positive whole numbers for numeric fields", () => {
    expect(validateFields([numberField], { copies: "0" }).copies).toBe("Enter a positive whole number.")
    expect(validateFields([numberField], { copies: "1.5" }).copies).toBe("Enter a positive whole number.")
    expect(validateFields([numberField], { copies: "-2" }).copies).toBe("Enter a positive whole number.")
    expect(validateFields([numberField], { copies: "3" })).toEqual({})
  })

  it("keeps email and phone validation behavior", () => {
    const fields: Field[] = [
      { id: "email", label: "Email", placeholder: "", type: "email" },
      { id: "phone", label: "Phone", placeholder: "", type: "tel" },
    ]
    expect(validateFields(fields, { email: "bad", phone: "123" })).toEqual({
      email: "Enter a valid email address.",
      phone: "Enter a valid phone number.",
    })
  })

  it("rejects quantities above the field ceiling and oversized notes", () => {
    const fields: Field[] = [
      { id: "pageCount", label: "Pages", placeholder: "", required: true, type: "number" },
      { id: "notes", label: "Notes", placeholder: "", multiline: true },
    ]
    expect(validateFields(fields, { pageCount: "10001", notes: "x" })).toEqual({ pageCount: "Enter a number no greater than 10000." })
    expect(validateFields(fields, { pageCount: "1", notes: "x".repeat(2001) }).notes).toContain("2000")
  })
})
