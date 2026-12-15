import type { Field } from "./intake-types"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/

export function validateFields(fields: Field[], values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const field of fields) {
    const value = (values[field.id] ?? "").trim()
    if (field.required && !value) {
      errors[field.id] = "This field is required."
      continue
    }
    if (!value) continue
    if (field.type === "email" && !EMAIL_PATTERN.test(value)) {
      errors[field.id] = "Enter a valid email address."
    } else if (field.type === "tel" && value.replace(/\D/g, "").length < 9) {
      errors[field.id] = "Enter a valid phone number."
    } else if (field.type === "number" && !POSITIVE_INTEGER_PATTERN.test(value)) {
      errors[field.id] = "Enter a positive whole number."
    }
  }
  return errors
}
