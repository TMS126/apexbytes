// components/tools/cv-validate.ts
import { formatPickerValue } from "./date-picker"
import { dateRange, splitLines } from "./cv-paper"
import type { CvData } from "./cv-paper"
import type { StepId } from "./cv-steps"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidPhone(value: string) {
  const normalized = value.trim()
  const digits = normalized.replace(/\D/g, "")
  return /^[+0-9().\s-]+$/.test(normalized) && (!normalized.includes("+") || normalized.startsWith("+")) && digits.length >= 9 && digits.length <= 15
}

function isValidLink(value: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    return Boolean(url.hostname.includes("."))
  } catch {
    return false
  }
}

// Required: full name; at least one of phone or email; a role's job title; an
// education entry's level, institution and qualification; a referee's name and
// phone (only when referees are listed). Everything else is optional.
export function validateStep(step: StepId, data: CvData): Record<string, string> {
  const errors: Record<string, string> = {}
  const required = (id: string, value: string) => {
    if (!value.trim()) errors[id] = "This field is required."
  }

  if (step === "details") {
    required("fullName", data.fullName)
    const hasPhone = data.phone.trim() !== ""
    const hasEmail = data.email.trim() !== ""
    if (!hasPhone && !hasEmail) errors.phone = "Add a phone number or an email address."
    if (hasPhone && !isValidPhone(data.phone)) errors.phone = "Enter a valid phone number."
    if (hasEmail && !EMAIL_PATTERN.test(data.email.trim())) errors.email = "Enter a valid email address."
    if (data.website.trim() && !isValidLink(data.website.trim())) errors.website = "Enter a valid website or LinkedIn link."
    if (data.region === "sa" && data.idNumber.trim() && !/^\d{13}$/.test(data.idNumber.replace(/\s/g, ""))) errors.idNumber = "A South African ID number has 13 digits."
  }

  if (step === "experience" && !data.noExperience) {
    for (const role of data.roles) {
      const key = `role-${role.id}`
      required(`${key}-title`, role.title)
      if (!role.current && role.startDate && role.endDate && role.endDate < role.startDate) {
        errors[`${key}-endDate`] = "End date cannot be before the start date."
      }
    }
  }

  if (step === "education") {
    for (const item of data.education) {
      const key = `edu-${item.id}`
      required(`${key}-level`, item.level)
      required(`${key}-qualification`, item.qualification)
      required(`${key}-institution`, item.institution)
      if (!item.current) {
        if (item.startDate && item.endDate && item.endDate < item.startDate) errors[`${key}-endDate`] = "Completion date cannot be before the start date."
      }
    }
  }

  if (step === "skills") {
    if (!data.refsOnRequest) {
      if (data.referees.length === 0) errors.referees = "Add at least one referee, or select references available on request."
      for (const ref of data.referees) {
        const phone = ref.phone ?? ""
        const email = ref.email ?? ""
        required(`ref-${ref.id}-name`, ref.name ?? "")
        required(`ref-${ref.id}-phone`, phone)
        if (phone.trim() && !isValidPhone(phone)) errors[`ref-${ref.id}-phone`] = "Enter a valid phone number."
        if (email.trim() && !EMAIL_PATTERN.test(email.trim())) errors[`ref-${ref.id}-email`] = "Enter a valid email address."
      }
    }
  }

  return errors
}

export function buildCvMessage(data: CvData): string {
  const lines: string[] = []
  const add = (label: string, value: string) => {
    if (value.trim()) lines.push(`${label}: ${value.trim()}`)
  }
  lines.push(`CV layout: ${data.style === "modern" ? "Modern (two columns)" : "Traditional (single column)"} · ${data.region === "sa" ? "South Africa" : "International"}`)
  add("Name", data.fullName)
  add("Title", data.professionalTitle)
  add("Phone", data.phone)
  add("Email", data.email)
  add("Town or city", data.city)
  add(data.region === "sa" ? "Province" : "Country", data.region === "sa" ? data.province : data.country)
  add("LinkedIn or portfolio", data.website)
  if (data.region === "sa") {
    add("ID number", data.idNumber)
    add("Date of birth", formatPickerValue(data.dateOfBirth, "day"))
    add("Nationality", data.nationality)
    add("Marital status", data.maritalStatus)
    add("Driver's licence", data.driverLicense)
  }
  add("About me", data.profile)
  if (data.noExperience) lines.push("Work experience: none yet")
  else data.roles.forEach((role, index) => {
    const employer = role.company.trim() ? ` at ${role.company.trim()}` : ""
    lines.push(`\nRole ${index + 1}: ${role.title}${employer}${role.employmentType ? ` (${role.employmentType})` : ""}`)
    const range = dateRange(role.startDate, role.endDate, role.current)
    if (range) lines.push(range)
    splitLines(role.responsibilities).forEach((line) => lines.push(`- ${line}`))
  })
  data.education.forEach((item, index) => {
    const typeSuffix = item.level !== "school" && item.type && item.type !== item.qualification ? ` (${item.type})` : ""
    const institution = item.institution.trim() ? ` at ${item.institution.trim()}` : ""
    lines.push(`\nEducation ${index + 1}: ${item.qualification}${typeSuffix}${institution}`)
    add("Level", item.level === "school" ? "School" : item.level === "tertiary" ? "Tertiary" : "Other training")
    add(data.region === "sa" ? "Province" : "Country", data.region === "sa" ? item.province : item.country)
    add("Institution type", item.institutionType)
    const range = dateRange(item.startDate, item.endDate, item.current, "Studying")
    if (range) lines.push(range)
    add("Notes", item.notes)
    add("Subjects", (item.subjects ?? []).join(", "))
  })
  add("\nSkills", data.skills.join(", "))
  add("Languages", data.languages.map((item) => `${item.name} (${item.level})`).join(", "))
  add("Certificates", data.certifications.join(", "))
  if (data.refsOnRequest) lines.push("References: available on request")
  else data.referees.forEach((ref, index) => lines.push(`Referee ${index + 1}: ${ref.name}, ${ref.position}, ${ref.phone}${ref.email ? `, ${ref.email}` : ""}`))
  lines.push(`Photo: ${data.region === "sa" && data.photo ? "Shown in the CV preview only — attach it separately in WhatsApp" : "Not included"}`)
  return lines.join("\n")
} 
