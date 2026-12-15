import type { Field } from "./intake-types"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/

export function fieldMaxLength(field: Field) {
  if (field.type === "email") return 254
  if (field.type === "tel") return 25
  if (field.type === "number") return 10
  if (field.multiline) return 2_000
  if (field.id.toLowerCase().includes("number") || field.id.toLowerCase().includes("code")) return 50
  return 250
}

export function fieldMaxValue(field: Field) {
  if (field.type !== "number") return undefined
  if (field.id === "householdSize") return 50
  if (field.id === "employeeCount") return 100_000
  return 10_000
}

export function validateFields(fields: Field[], values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const field of fields) {
    const value = (values[field.id] ?? "").trim()
    if (field.required && !value) {
      errors[field.id] = "This field is required."
      continue
    }
    if (!value) continue
    if (value.length > fieldMaxLength(field)) {
      errors[field.id] = `Please keep this answer under ${fieldMaxLength(field)} characters.`
      continue
    }
    if (field.type === "email" && !EMAIL_PATTERN.test(value)) {
      errors[field.id] = "Enter a valid email address."
    } else if (field.type === "tel" && value.replace(/\D/g, "").length < 9) {
      errors[field.id] = "Enter a valid phone number."
    } else if (field.type === "number" && !POSITIVE_INTEGER_PATTERN.test(value)) {
      errors[field.id] = "Enter a positive whole number."
    } else if (field.type === "number" && Number(value) > (fieldMaxValue(field) ?? Number.MAX_SAFE_INTEGER)) {
      errors[field.id] = `Enter a number no greater than ${fieldMaxValue(field)}.`
    }
  }
  return errors
}
