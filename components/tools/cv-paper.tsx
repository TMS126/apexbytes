// components/tools/cv-paper.tsx
"use client"

import Image from "next/image"
import type { CSSProperties, ReactNode } from "react"
import { formatPickerValue } from "./date-picker"
import { SA_PROVINCES } from "@/lib/data/cv-options"
import { useCallback, useLayoutEffect, useRef, useState } from "react"

export type CvStyle = "traditional" | "modern"
export type CvRegion = "sa" | "intl"

export type CvRole = { id: number; title: string; company: string; employmentType: string; startDate: string; endDate: string; current: boolean; responsibilities: string }
export type CvEducationLevel = "school" | "tertiary" | "other"
export type CvEducation = {
  id: number
  level: CvEducationLevel
  institutionType: string
  province: string
  country: string
  type: string
  qualification: string
  institution: string
  startDate: string
  endDate: string
  current: boolean
  notes: string
  subjects: string[]
}
export type CvReferee = { id: number; name: string; position: string; phone: string; email: string }
export type CvLanguage = { name: string; level: string }

export type CvData = {
  style: CvStyle
  region: CvRegion
  fullName: string
  professionalTitle: string
  phone: string
  email: string
  city: string
  province: string
  country: string
  website: string
  profile: string
  idNumber: string
  dateOfBirth: string
  nationality: string
  maritalStatus: string
  driverLicense: string
  photo: string | null
  noExperience: boolean
  roles: CvRole[]
  education: CvEducation[]
  skills: string[]
  languages: CvLanguage[]
  certifications: string[]
  refsOnRequest: boolean
  referees: CvReferee[]
}

export const newRole = (id: number): CvRole => ({ id, title: "", company: "", employmentType: "", startDate: "", endDate: "", current: false, responsibilities: "" })
export const newEducation = (id: number): CvEducation => ({ id, level: "school", institutionType: "", province: "", country: "", type: "", qualification: "", institution: "", startDate: "", endDate: "", current: false, notes: "", subjects: [] })
export const newReferee = (id: number): CvReferee => ({ id, name: "", position: "", phone: "", email: "" })

export const EMPTY_CV: CvData = {
  style: "traditional",
  region: "sa",
  fullName: "",
  professionalTitle: "",
  phone: "",
  email: "",
  city: "",
  province: "",
  country: "",
  website: "",
  profile: "",
  idNumber: "",
  dateOfBirth: "",
  nationality: "",
  maritalStatus: "",
  driverLicense: "",
  photo: null,
  noExperience: false,
  roles: [newRole(1)],
  education: [newEducation(1)],
  skills: [],
  languages: [],
  certifications: [],
  refsOnRequest: true,
  referees: [],
}

export const PROVINCES = SA_PROVINCES

export function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean)
}

export function dateRange(start: string, end: string, current: boolean, currentLabel = "Present"): string {
  const from = formatPickerValue(start, "month")
  const to = current ? currentLabel : formatPickerValue(end, "month")
  if (from && to) return `${from} — ${to}`
  return from || to
}

export function contactItems(data: CvData): string[] {
  const place = [data.city, data.region === "sa" ? data.province : data.country].filter(Boolean).join(", ")
  return [data.phone, data.email, place, data.website].filter(Boolean)
}

export function personalDetails(data: CvData): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = []
  if (data.region === "sa") {
    if (data.idNumber.trim()) rows.push({ label: "ID number", value: data.idNumber.trim() })
    if (data.dateOfBirth) rows.push({ label: "Date of birth", value: formatPickerValue(data.dateOfBirth, "day") })
    if (data.nationality.trim()) rows.push({ label: "Nationality", value: data.nationality.trim() })
    if (data.maritalStatus) rows.push({ label: "Marital status", value: data.maritalStatus })
    if (data.driverLicense) rows.push({ label: "Driver's licence", value: data.driverLicense })
  }
  return rows
}

export function shouldRenderReferences(data: Pick<CvData, "refsOnRequest" | "referees">): boolean {
  return data.refsOnRequest || data.referees.some((ref) => Boolean(ref.name.trim()))
}

const roleHasContent = (role: CvRole) => Boolean(role.title.trim() || role.company.trim() || role.responsibilities.trim())
const educationHasContent = (item: CvEducation) => Boolean(item.qualification.trim() || item.institution.trim() || item.type)

// ── Palette ────────────────────────────────────────────────────────────────
const INK = "#10211F"
const TEAL = "#14544F"
const MINT = "#D6EBE6"
const MUTED = "#4B5D5A"
const GHOST = "#53635F"
const RULE = "#DCE7E4"
const SERIF = 'Georgia, "Times New Roman", serif'
const SANS = 'var(--font-dm-sans), "DM Sans", system-ui, sans-serif'

// ── Page-break markers ─────────────────────────────────────────────────────
// data-cv-unit  = a block that may start a new page but is never cut in half.
// data-cv-glue  = must stay on the same page as the element right after it
//                 (a section title with its first item, a role header with its
//                 first bullet).
const UNIT = { "data-cv-unit": "" } as const
const GLUE = { "data-cv-unit": "", "data-cv-glue": "" } as const

function SectionTitle({ children, centered = false }: { children: ReactNode; centered?: boolean }) {
  return (
    <div {...GLUE} style={{ color: TEAL, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", textAlign: centered ? "center" : "left", marginBottom: 7 }}>
      {children}
    </div>
  )
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <div {...UNIT} style={{ display: "flex", gap: 6, marginTop: 2 }}>
      <span style={{ color: TEAL }}>•</span>
      <span style={{ minWidth: 0 }}>{children}</span>
    </div>
  )
}

function Block({ children, centered = false, last = false }: { children: ReactNode; centered?: boolean; last?: boolean }) {
  return <div style={{ marginTop: 16, paddingTop: centered ? 14 : 0, borderTop: centered && !last ? `1px solid ${RULE}` : undefined }}>{children}</div>
}

function Experience({ data, centered }: { data: CvData; centered: boolean }) {
  const roles = data.roles.filter(roleHasContent)
  if (data.noExperience || roles.length === 0) return null
  return (
    <Block centered={centered}>
      <SectionTitle centered={centered}>Experience</SectionTitle>
      {roles.map((role) => {
        const sub = [role.company, role.employmentType].filter(Boolean).join(" • ")
        return (
          <div key={role.id} style={{ marginBottom: 10 }}>
            <div {...GLUE}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 12.5 }}>{role.title || "Job title"}</div>
                <div style={{ color: TEAL, fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap" }}>{dateRange(role.startDate, role.endDate, role.current)}</div>
              </div>
              {sub && <div style={{ color: MUTED }}>{sub}</div>}
            </div>
            {splitLines(role.responsibilities).map((line, index) => <Bullet key={index}>{line}</Bullet>)}
          </div>
        )
      })}
    </Block>
  )
}

function Education({ data, centered }: { data: CvData; centered: boolean }) {
  const items = data.education.filter(educationHasContent)
  if (items.length === 0) return null
  return (
    <Block centered={centered}>
      <SectionTitle centered={centered}>Education</SectionTitle>
      {items.map((item) => {
        const subjects = item.subjects ?? []
        const sub = [item.institution, item.qualification ? item.type : ""].filter(Boolean).join(" • ")
        return (
          <div key={item.id} style={{ marginBottom: 8 }}>
            <div {...GLUE}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 12.5 }}>{item.qualification || item.type}</div>
                <div style={{ color: TEAL, fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap" }}>{dateRange(item.startDate, item.endDate, item.current, "Studying")}</div>
              </div>
              {sub && <div style={{ color: MUTED }}>{sub}</div>}
            </div>
            {subjects.length > 0 && (
              <div {...UNIT} style={{ display: "flex", flexWrap: "wrap", justifyContent: centered ? "center" : "flex-start", gap: 4, marginTop: 4 }}>
                {subjects.map((subject) => (
                  <span key={subject} style={{ background: MINT, color: TEAL, borderRadius: 999, padding: "1px 8px", fontSize: 9.5, fontWeight: 600 }}>{subject}</span>
                ))}
              </div>
            )}
            {item.notes.trim() && <div {...UNIT} style={{ marginTop: 2 }}>{item.notes.trim()}</div>}
          </div>
        )
      })}
    </Block>
  )
}

function Certifications({ data, centered }: { data: CvData; centered: boolean }) {
  if (data.certifications.length === 0) return null
  return (
    <Block centered={centered}>
      <SectionTitle centered={centered}>Certifications</SectionTitle>
      {data.certifications.map((item, index) => <Bullet key={`${item}-${index}`}>{item}</Bullet>)}
    </Block>
  )
}

function References({ data, centered }: { data: CvData; centered: boolean }) {
  if (!shouldRenderReferences(data)) return null
  return (
    <Block centered={centered} last>
      <SectionTitle centered={centered}>References</SectionTitle>
      {data.refsOnRequest ? (
        <div {...UNIT} style={{ color: MUTED, textAlign: centered ? "center" : "left" }}>References available on request</div>
      ) : (
        <div {...UNIT} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          {data.referees.filter((ref) => ref.name.trim()).map((ref) => (
            <div key={ref.id}>
              <div style={{ fontWeight: 700 }}>{ref.name}</div>
              {ref.position && <div style={{ color: MUTED }}>{ref.position}</div>}
              <div style={{ color: MUTED }}>{[ref.phone, ref.email].filter(Boolean).join(" • ")}</div>
            </div>
          ))}
        </div>
      )}
    </Block>
  )
}

function PhotoCircle({ src, size }: { src: string; size: number }) {
  return <Image unoptimized src={src} alt="Profile photo" width={size} height={size} style={{ width: size, height: size, objectFit: "cover", borderRadius: "50%" }} />
}

const LEVEL_BADGE: Record<string, { background: string; color: string; border?: string }> = {
  "Home language": { background: TEAL, color: "#FFFFFF" },
  Fluent: { background: "#2E7D76", color: "#FFFFFF" },
  Good: { background: MINT, color: TEAL },
  Basic: { background: "#FFFFFF", color: MUTED, border: `1px solid ${RULE}` },
}

function LanguagePill({ item, block = false }: { item: CvLanguage; block?: boolean }) {
  const badge = LEVEL_BADGE[item.level]
  return (
    <span style={{ display: block ? "flex" : "inline-flex", justifyContent: "space-between", alignItems: "center", gap: 8, border: `1px solid ${RULE}`, background: "#FFFFFF", borderRadius: 999, padding: badge ? "2px 3px 2px 10px" : "2px 10px", fontSize: 10.5, fontWeight: 600, color: INK }}>
      <span>{item.name}</span>
      {badge && <span style={{ background: badge.background, color: badge.color, border: badge.border, borderRadius: 999, padding: "1px 8px", fontSize: 9.5, fontWeight: 700, whiteSpace: "nowrap" }}>{item.level}</span>}
    </span>
  )
}

function Traditional({ data }: { data: CvData }) {
  const contact = contactItems(data)
  const details = personalDetails(data)
  const photo = data.region === "sa" ? data.photo : null
  return (
    <div style={{ padding: "34px 32px 30px" }}>
      <div {...UNIT} style={{ textAlign: "center" }}>
        {photo && <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><PhotoCircle src={photo} size={76} /></div>}
        <div style={{ fontFamily: SERIF, fontSize: 30, lineHeight: 1.1, fontWeight: 500, color: data.fullName ? INK : GHOST }}>{data.fullName || "Your full name"}</div>
        <div style={{ marginTop: 8, color: data.professionalTitle ? TEAL : GHOST, letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 11.5, fontWeight: 600 }}>{data.professionalTitle || "Professional title"}</div>
        <div style={{ marginTop: 10, color: contact.length ? MUTED : GHOST, fontSize: 11.5 }}>{contact.length ? contact.join("  •  ") : "Phone  •  Email  •  Town or city"}</div>
      </div>
      <div {...UNIT} style={{ marginTop: 18, borderRadius: "var(--ui-radius-surface)", background: MINT, padding: "14px 18px" }}>
        <SectionTitle centered>Profile</SectionTitle>
        <div style={{ color: data.profile ? INK : GHOST, whiteSpace: "pre-line" }}>{data.profile || "Your short introduction will appear here."}</div>
      </div>
      <Experience data={data} centered />
      <Education data={data} centered />
      {data.skills.length > 0 && (
        <Block centered>
          <SectionTitle centered>Skills</SectionTitle>
          <div {...UNIT} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 5 }}>
            {data.skills.map((skill) => (
              <span key={skill} style={{ background: TEAL, color: "#FFFFFF", borderRadius: 999, padding: "3px 10px", fontSize: 10.5, fontWeight: 600 }}>{skill}</span>
            ))}
          </div>
        </Block>
      )}
      <Certifications data={data} centered />
      {data.languages.length > 0 && (
        <Block centered>
          <SectionTitle centered>Languages</SectionTitle>
          <div {...UNIT} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 5 }}>
            {data.languages.map((item) => <LanguagePill key={item.name} item={item} />)}
          </div>
        </Block>
      )}
      {details.length > 0 && (
        <Block centered>
          <SectionTitle centered>Personal details</SectionTitle>
          <div {...UNIT} style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
            {details.map((row) => (
              <div key={row.label}>
                <div style={{ color: MUTED, fontSize: 10.5 }}>{row.label}</div>
                <div style={{ fontWeight: 600 }}>{row.value}</div>
              </div>
            ))}
          </div>
        </Block>
      )}
      <References data={data} centered />
    </div>
  )
}

function ModernSidebar({ data }: { data: CvData }) {
  const contact = contactItems(data)
  const details = personalDetails(data)
  const photo = data.region === "sa" ? data.photo : null
  return (
    <div style={{ background: MINT, padding: "30px 14px" }}>
      <div {...UNIT}>
        {photo && <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><PhotoCircle src={photo} size={72} /></div>}
        <SectionTitle>Contact</SectionTitle>
        {contact.length ? contact.map((item) => <div key={item} style={{ marginBottom: 4 }}>{item}</div>) : <div style={{ color: GHOST }}>Phone, email and town</div>}
      </div>
      {details.length > 0 && (
        <div {...UNIT} style={{ marginTop: 16 }}>
          <SectionTitle>Personal details</SectionTitle>
          {details.map((row) => (
            <div key={row.label} style={{ marginBottom: 5 }}>
              <div style={{ color: MUTED, fontSize: 10.5 }}>{row.label}</div>
              <div style={{ fontWeight: 600 }}>{row.value}</div>
            </div>
          ))}
        </div>
      )}
      {data.skills.length > 0 && (
        <div {...UNIT} style={{ marginTop: 16 }}>
          <SectionTitle>Skills</SectionTitle>
          {data.skills.map((skill) => <Bullet key={skill}>{skill}</Bullet>)}
        </div>
      )}
      {data.languages.length > 0 && (
        <div {...UNIT} style={{ marginTop: 16 }}>
          <SectionTitle>Languages</SectionTitle>
          <div style={{ display: "grid", gap: 5 }}>
            {data.languages.map((item) => <LanguagePill key={item.name} item={item} block />)}
          </div>
        </div>
      )}
    </div>
  )
}

function ModernMain({ data }: { data: CvData }) {
  return (
    <div style={{ padding: "30px 20px 28px" }}>
      <div {...UNIT}>
        <div style={{ fontFamily: SERIF, fontSize: 27, lineHeight: 1.1, fontWeight: 500, color: data.fullName ? INK : GHOST }}>{data.fullName || "Your full name"}</div>
        <div style={{ marginTop: 7, color: data.professionalTitle ? TEAL : GHOST, letterSpacing: "0.18em", textTransform: "uppercase", fontSize: 11, fontWeight: 600 }}>{data.professionalTitle || "Professional title"}</div>
      </div>
      <div {...UNIT} style={{ marginTop: 16 }}>
        <SectionTitle>Profile</SectionTitle>
        <div style={{ color: data.profile ? INK : GHOST, whiteSpace: "pre-line" }}>{data.profile || "Your short introduction will appear here."}</div>
      </div>
      <Experience data={data} centered={false} />
      <Education data={data} centered={false} />
      <Certifications data={data} centered={false} />
      <References data={data} centered={false} />
    </div>
  )
}

// ── A4 sheet + pagination ──────────────────────────────────────────────────
const PAGE_W = 620
const PAGE_H = Math.round((PAGE_W * 297) / 210) // A4 ratio
const TOP_INSET = 30   // breathing room at the top of pages 2+
const BOTTOM_PAD = 26  // keeps text off the bottom edge
const AVAIL_FIRST = PAGE_H - BOTTOM_PAD
const AVAIL_NEXT = PAGE_H - BOTTOM_PAD - TOP_INSET
const MAX_PAGES = 12

function CvSheet({ data, minHeight }: { data: CvData; minHeight?: number }) {
  const modern = data.style === "modern"
  const base: CSSProperties = {
    width: PAGE_W,
    minHeight,
    boxSizing: "border-box",
    background: "#FFFFFF",
    color: INK,
    fontFamily: SANS,
    fontSize: 12,
    lineHeight: 1.5,
    overflowWrap: "anywhere",
    textAlign: "left",
  }
  if (modern) {
    return (
      <div style={{ ...base, display: "grid", gridTemplateColumns: "34% 1fr" }}>
        <ModernSidebar data={data} />
        <ModernMain data={data} />
      </div>
    )
  }
  return (
    <div style={base}>
      <Traditional data={data} />
    </div>
  )
}

// Finds where each page should start. A break is only allowed at the top of a
// data-cv-unit that no other unit straddles (so the modern sidebar is never cut
// through) and that is not glued to the element before it. If nothing fits, it
// falls back to a hard cut at the page limit.
function computeBreaks(root: HTMLElement): number[] {
  const rootTop = root.getBoundingClientRect().top
  const total = root.offsetHeight
  const rects = Array.from(root.querySelectorAll<HTMLElement>("[data-cv-unit]")).map((el) => {
    const box = el.getBoundingClientRect()
    let bottom = box.bottom - rootTop
    if (el.hasAttribute("data-cv-glue")) {
      const next = el.nextElementSibling
      if (next) bottom = next.getBoundingClientRect().top - rootTop + 1
    }
    return { top: box.top - rootTop, bottom }
  })

  const breaks = [0]
  let start = 0
  while (breaks.length < MAX_PAGES) {
    const avail = breaks.length === 1 ? AVAIL_FIRST : AVAIL_NEXT
    if (total - start <= avail) break
    const limit = start + avail
    let best = -1
    for (const { top } of rects) {
      if (top <= start + avail * 0.35 || top > limit) continue
      if (rects.some((r) => r.top < top - 0.5 && r.bottom > top + 0.5)) continue
      if (top > best) best = top
    }
    const next = best > 0 ? best : limit
    breaks.push(next)
    start = next
  }
  return breaks
}

export function CvPaper({ data }: { data: CvData }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [breaks, setBreaks] = useState<number[]>([0])
  const modern = data.style === "modern"

  const measure = useCallback(() => {
    const wrap = wrapRef.current
    const root = measureRef.current
    if (!wrap || !root) return
    if (wrap.clientWidth > 0) setScale(Math.min(1, wrap.clientWidth / PAGE_W))
    const next = computeBreaks(root)
    setBreaks((prev) => (prev.length === next.length && prev.every((value, i) => value === next[i]) ? prev : next))
  }, [])

  useLayoutEffect(() => {
    let frame = 0
    let active = true
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    scheduleMeasure()
    const observer = new ResizeObserver(scheduleMeasure)
    if (wrapRef.current) observer.observe(wrapRef.current)
    if (measureRef.current) observer.observe(measureRef.current)
    // Web fonts change line heights after first paint.
    document.fonts?.ready.then(() => { if (active) scheduleMeasure() })
    return () => { active = false; cancelAnimationFrame(frame); observer.disconnect() }
  }, [measure])

  // Content can move without the total height changing, so re-measure on edits.
  useLayoutEffect(() => { measure() }, [data, measure])

  const sheetMinHeight = breaks[breaks.length - 1] + PAGE_H

  return (
    <div ref={wrapRef} style={{ width: "100%", maxWidth: PAGE_W, margin: "0 auto" }}>
      <div
        ref={measureRef}
        aria-hidden
        style={{ position: "fixed", top: 0, left: -99999, width: PAGE_W, visibility: "hidden", pointerEvents: "none" }}
      >
        <CvSheet data={data} />
      </div>
      <div style={{ display: "grid", gap: 14 }}>
        {breaks.map((start, index) => {
          const last = index === breaks.length - 1
          const avail = index === 0 ? AVAIL_FIRST : AVAIL_NEXT
          const clipHeight = last ? avail : breaks[index + 1] - start
          const inset = index === 0 ? 0 : TOP_INSET
          return (
            // Every page renders the full sheet, so only page 1 is exposed to
            // screen readers; the rest would just repeat the CV.
            <div key={index} aria-hidden={index > 0 ? true : undefined}>
              <div
                style={{
                  width: PAGE_W * scale,
                  height: PAGE_H * scale,
                  margin: "0 auto",
                  overflow: "hidden",
                  background: "#FFFFFF",
                  boxShadow: "0 18px 42px -24px rgba(15,23,42,.6)",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: PAGE_W,
                    height: PAGE_H,
                    overflow: "hidden",
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    // Carries the modern sidebar colour through the page margins.
                    background: modern ? `linear-gradient(to right, ${MINT} 34%, #FFFFFF 34%)` : "#FFFFFF",
                  }}
                >
                  <div style={{ position: "absolute", left: 0, top: inset, width: PAGE_W, height: clipHeight, overflow: "hidden" }}>
                    <div style={{ marginTop: -start }}>
                      <CvSheet data={data} minHeight={sheetMinHeight} />
                    </div>
                  </div>
                </div>
              </div>
              {breaks.length > 1 && <div style={{ textAlign: "center", fontSize: 11, marginTop: 6, opacity: 0.7 }}>Page {index + 1} of {breaks.length}</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
                                              } 
