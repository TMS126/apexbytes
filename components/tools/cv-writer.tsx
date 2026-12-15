// components/tools/cv-writer.tsx
"use client"

import { useRef, useState } from "react"
import type { ReactNode } from "react"
import { FileArrowUp, Plus, WhatsappLogo } from "@phosphor-icons/react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { waChatLink } from "@/lib/brand"
import { ToolPageHeader } from "@/components/tools/tool-page-header"
import { ToolHelpAccordion } from "@/components/tools/tool-help-accordion"
import { ErrorAlert } from "@/components/ui/error-alert"
import { todayValue } from "./date-picker"
import { CvPaper, EMPTY_CV, PROVINCES, newEducation, newReferee, newRole } from "./cv-paper"
import type { CvData, CvEducation, CvReferee, CvRole } from "./cv-paper"
import { STEPS } from "./cv-steps"
import type { StepId } from "./cv-steps"
import { CheckField, ChipField, DateField, FormContext, PRIMARY_BUTTON, PRIMARY_STYLE, SearchableField, SelectField, TextField } from "./cv-fields"
import { RefereeEditor, RoleEditor } from "./cv-editors"
import { EducationEditor } from "./cv-education-editor"
import { buildCvMessage, validateStep } from "./cv-validate"
import { useSaTowns } from "./use-sa-locations"
import {
  CERTIFICATION_SUGGESTIONS,
  COUNTRY_OPTIONS,
  JOB_TITLE_SUGGESTIONS,
  LANGUAGE_LEVELS,
  LANGUAGE_SUGGESTIONS,
  LICENCES,
  MARITAL_STATUS,
  SKILL_SUGGESTIONS,
} from "@/lib/data/cv-options"

const CV_HELP = [
  { question: "What information do I need before I start?", answer: "Your name, a phone number or email, a short introduction, your work history, your qualifications and your skills. Required fields are marked with an asterisk; everything else is optional." },
  { question: "What is the difference between Traditional and Modern?", answer: "Traditional is a single column with a centred heading, which prints cleanly and suits most employers. Modern uses a coloured side panel for contact, skills and languages, with your experience on the right." },
  { question: "What does the South Africa / International choice change?", answer: "South Africa adds optional ID number, date of birth, nationality, marital status and a photo. International leaves those out, because employers abroad usually do not want them. Only include personal details an employer asks for." },
  { question: "I have no work experience. Can I still make a CV?", answer: "Yes. Tick “I have no work experience yet” and your CV will lead with your education, skills and languages." },
  { question: "What happens when I finish?", answer: "Review the layout, then send your details to ApexBytesHub on WhatsApp. We can check, polish and print it for you." },
]

const STYLE_OPTIONS = [
  { value: "traditional", label: "Traditional — single column" },
  { value: "modern", label: "Modern — two columns" },
]
const REGION_OPTIONS = [
  { value: "sa", label: "South Africa" },
  { value: "intl", label: "International (abroad)" },
]
const STYLE_NOTE: Record<CvData["style"], string> = {
  traditional: "Traditional: one column with a centred heading. Easy to read and prints cleanly.",
  modern: "Modern: a coloured side panel for contact, skills and languages, with your experience on the right.",
}
const REGION_NOTE: Record<CvData["region"], string> = {
  sa: "South Africa: adds optional ID number, date of birth, nationality, marital status, driver's licence and a photo. Only include what the employer asks for.",
  intl: "International: leaves out photo, ID number, date of birth and marital status, which employers abroad usually do not want.",
}

function CvCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="abh-card cv-editor-card p-5 md:p-7">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  )
}

function Stepper({ step }: { step: StepId }) {
  const current = STEPS.findIndex((item) => item.id === step)
  return (
    <div className="cv-stepper grid text-xs" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
      {STEPS.map((item, index) => (
        <div key={item.id} className="relative flex min-w-0 flex-col items-center gap-2">
          {index < STEPS.length - 1 && <span className="cv-step-line absolute left-1/2 top-3.5 h-px w-full" />}
          <div className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${index < current ? "bg-emerald-500 text-[#052e16]" : index === current ? "bg-[var(--brand-orange)] text-[var(--on-brand-orange)]" : "cv-step-muted"}`}>
            {index < current ? "✓" : index + 1}
          </div>
          <span className={`max-w-full truncate ${index === current ? "block font-semibold cv-step-active" : "hidden md:block"}`}>{item.label}</span>
        </div>
      ))}
    </div>
  )
}

export function CvTool() {
  const [data, setData] = useState<CvData>(EMPTY_CV)
  const [step, setStep] = useState<StepId>("style")
  const [attempted, setAttempted] = useState(false)
  const [shakeCount, setShakeCount] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const idCounter = useRef(100)
  const sa = data.region === "sa"
  const townData = useSaTowns(sa ? data.province : "")
  const takeId = () => {
    idCounter.current += 1
    return idCounter.current
  }

  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setData((current) => ({ ...current, [key]: value }))
  const updateRole = (id: number, patch: Partial<CvRole>) => setData((current) => ({ ...current, roles: current.roles.map((role) => (role.id === id ? { ...role, ...patch } : role)) }))
  const updateEducation = (id: number, patch: Partial<CvEducation>) => setData((current) => ({ ...current, education: current.education.map((item) => (item.id === id ? { ...item, ...patch } : item)) }))
  const updateReferee = (id: number, patch: Partial<CvReferee>) => setData((current) => ({ ...current, referees: current.referees.map((item) => (item.id === id ? { ...item, ...patch } : item)) }))

  const stepIndex = STEPS.findIndex((item) => item.id === step)
  const errors = validateStep(step, data)
  const scrollToTop = () => window.requestAnimationFrame(() => document.getElementById("main-content")?.scrollIntoView({ behavior: "smooth", block: "start" }))

  const next = () => {
    const keys = Object.keys(errors)
    if (keys.length > 0) {
      setAttempted(true)
      setShakeCount((count) => count + 1)
      setNotice(`Please complete the highlighted details before continuing (${keys.length} to fix).`)
      window.requestAnimationFrame(() => {
        const element = document.getElementById(`cv-${keys[0]}`)
        element?.scrollIntoView({ behavior: "smooth", block: "center" })
        element?.focus({ preventScroll: true })
      })
      return
    }
    setAttempted(false)
    setNotice(null)
    setStep(STEPS[Math.min(stepIndex + 1, STEPS.length - 1)].id)
    scrollToTop()
  }

  const back = () => {
    setAttempted(false)
    setNotice(null)
    setStep(STEPS[Math.max(stepIndex - 1, 0)].id)
    scrollToTop()
  }

  const handlePhoto = async (file?: File) => {
    if (!file) return
    const genericMime = !file.type || file.type === "application/octet-stream"
    const validType = ["image/jpeg", "image/png"].includes(file.type) || (genericMime && /\.(jpe?g|png)$/i.test(file.name.trim()))
    if (!validType || file.size > 2 * 1024 * 1024) {
      setNotice("Please choose a JPG or PNG photo under 2 MB.")
      return
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)
      if (!jpeg && !png) {
        setNotice("That file is not a valid JPG or PNG image.")
        return
      }
    } catch {
      setNotice("That photo could not be read. Try a different JPG or PNG.")
      return
    }
    setNotice(null)
    const reader = new FileReader()
    reader.onload = () => set("photo", typeof reader.result === "string" ? reader.result : null)
    // AUDIT FIX: a failed read used to fail silently with no message.
    reader.onerror = () => setNotice("That photo could not be read. Try a different JPG or PNG.")
    reader.readAsDataURL(file)
  }

  const addUnique = (list: string[], text: string) => (list.some((item) => item.toLowerCase() === text.toLowerCase()) ? list : [...list, text])

  const whatsappHref = waChatLink("CV Writing / CV Typing", buildCvMessage(data))

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content" className="abh-layout-container pb-28 pt-[calc(var(--nav-h)+2rem)] lg:pb-20">
        <ToolPageHeader title="CV Writer">
          <Stepper step={step} />
          {notice && <ErrorAlert className="mx-auto mt-4 max-w-xl">{notice}</ErrorAlert>}
        </ToolPageHeader>

        <div className="cv-editor grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(660px,.9fr)] xl:items-start">
          <section className="min-w-0">
            <FormContext.Provider value={{ attempted, errors }}>
              {step === "style" && (
                <CvCard title="Choose your CV" subtitle="Pick a layout and where you will send it. You can change both later.">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <SelectField id="style" label="CV style" value={data.style} onChange={(value) => set("style", value as CvData["style"])} options={STYLE_OPTIONS} allowEmpty={false} />
                    <SelectField id="region" label="Where is this CV for?" value={data.region} onChange={(value) => set("region", value as CvData["region"])} options={REGION_OPTIONS} allowEmpty={false} />
                  </div>
                  <div className="mt-5 space-y-2 rounded-lg bg-muted/60 p-4 text-left text-sm text-muted-foreground">
                    <p>{STYLE_NOTE[data.style]}</p>
                    <p>{REGION_NOTE[data.region]}</p>
                  </div>
                </CvCard>
              )}

              {step === "details" && (
                <CvCard title="Your details" subtitle="Start with the basics. Fields marked * are required.">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField id="fullName" label="Full name" value={data.fullName} onChange={(value) => set("fullName", value)} placeholder="Your first name and surname" required />
                    <SearchableField
                      errorId="professionalTitle"
                      id="cv-professionalTitle"
                      label="Professional title"
                      value={data.professionalTitle}
                      onChange={(value) => set("professionalTitle", value)}
                      options={JOB_TITLE_SUGGESTIONS}
                      allowCustom
                      placeholder="Search a job title"
                      searchPlaceholder="Type a job title…"
                      hint="The job you are looking for or do best. Pick a common title or type your own."
                    />
                    <TextField id="phone" label="Phone number" value={data.phone} onChange={(value) => set("phone", value)} placeholder="A number employers can reach you on" type="tel" inputMode="tel" hint="Add a phone number, an email, or both." />
                    <TextField id="email" label="Email address" value={data.email} onChange={(value) => set("email", value)} placeholder="name@example.com" type="email" inputMode="email" />
                    {sa ? (
                      <SelectField id="province" label="Province" value={data.province} onChange={(value) => setData((current) => ({ ...current, province: value, city: "" }))} options={PROVINCES} />
                    ) : (
                      <SelectField id="country" label="Country" value={data.country} onChange={(value) => set("country", value)} options={COUNTRY_OPTIONS} />
                    )}
                    {sa ? (
                      <SearchableField
                        errorId="city"
                        id="cv-city"
                        label="Town or city"
                        value={data.city}
                        onChange={(value) => set("city", value)}
                        options={townData.options}
                        loading={townData.loading}
                        allowCustom
                        placeholder={data.province ? "Search a town or city" : "Choose a province first, or type your town"}
                        searchPlaceholder="Type a town or city…"
                        hint={townData.error ?? (data.province ? "Pick a town in your province, or type your own." : "Choose your province above to see its towns.")}
                      />
                    ) : (
                      <TextField id="city" label="Town or city" value={data.city} onChange={(value) => set("city", value)} placeholder="Where you live" />
                    )}
                    <TextField id="website" label="LinkedIn or portfolio" value={data.website} onChange={(value) => set("website", value)} placeholder="Optional link" />
                    {sa && (
                      <>
                        <SelectField id="driverLicense" label="Driver's licence" value={data.driverLicense} onChange={(value) => set("driverLicense", value)} options={LICENCES} />
                        <TextField id="idNumber" label="ID number" value={data.idNumber} onChange={(value) => set("idNumber", value)} placeholder="13-digit ID number (optional)" hint="Only add this if the employer asks for it." inputMode="numeric" />
                        <DateField id="dateOfBirth" label="Date of birth" mode="day" value={data.dateOfBirth} onChange={(value) => set("dateOfBirth", value)} max={todayValue("day")} initialView="1995-01" hint="Optional" />
                        <SelectField id="nationality" label="Nationality" value={data.nationality} onChange={(value) => set("nationality", value)} options={COUNTRY_OPTIONS} />
                        <SelectField id="maritalStatus" label="Marital status" value={data.maritalStatus} onChange={(value) => set("maritalStatus", value)} options={MARITAL_STATUS} />
                      </>
                    )}
                    <TextField span2 multiline id="profile" label="About me" value={data.profile} onChange={(value) => set("profile", value)} placeholder="Who you are, what you do best and the role you want." hint="Two to four sentences. Be specific and honest." />
                  </div>
                  {sa && (
                    <div className="mt-6 flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">Optional photo (JPG or PNG, under 2 MB)</span>
                      <div className="flex items-center gap-3">
                        {data.photo && <button type="button" onClick={() => set("photo", null)} className="cv-remove-role"><span>Remove</span></button>}
                        <label className="cv-upload-button inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--brand-orange)]">
                          <FileArrowUp size={18} aria-hidden="true" />
                          <span>{data.photo ? "Choose another" : "Upload photo"}</span>
                          <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(event) => handlePhoto(event.target.files?.[0])} />
                        </label>
                      </div>
                    </div>
                  )}
                </CvCard>
              )}

              {step === "experience" && (
                <CvCard title="Work experience" subtitle="Most recent first. Add every role you want employers to see.">
                  <CheckField label="I have no work experience yet" checked={data.noExperience} onChange={(checked) => set("noExperience", checked)} />
                  {data.noExperience ? (
                    <p className="mt-3 rounded-lg bg-muted/60 p-4 text-left text-sm text-muted-foreground">No problem. Your CV will lead with your education, skills and languages. You can add volunteering or short jobs later if you want.</p>
                  ) : (
                    <>
                      <div className="mt-4 space-y-5">
                        {data.roles.map((role, index) => (
                          <RoleEditor key={role.id} role={role} index={index} canRemove={data.roles.length > 1} onChange={(patch) => updateRole(role.id, patch)} onRemove={() => set("roles", data.roles.filter((item) => item.id !== role.id))} />
                        ))}
                      </div>
                      <button type="button" onClick={() => set("roles", [...data.roles, newRole(takeId())])} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--brand-orange)] py-3 text-sm font-semibold text-[var(--brand-orange)]">
                        <Plus size={16} weight="bold" aria-hidden="true" />
                        <span>Add another role</span>
                      </button>
                    </>
                  )}
                </CvCard>
              )}

              {step === "education" && (
                <CvCard title="Education" subtitle="Add your highest qualification first. Pick the real dates from the calendar.">
                  <div className="space-y-5">
                    {data.education.map((item, index) => (
                      <EducationEditor key={item.id} item={item} index={index} canRemove={data.education.length > 1} region={data.region} onChange={(patch) => updateEducation(item.id, patch)} onRemove={() => set("education", data.education.filter((entry) => entry.id !== item.id))} />
                    ))}
                  </div>
                  <button type="button" onClick={() => set("education", [...data.education, newEducation(takeId())])} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--brand-orange)] py-3 text-sm font-semibold text-[var(--brand-orange)]">
                    <Plus size={16} weight="bold" aria-hidden="true" />
                    <span>Add another qualification</span>
                  </button>
                </CvCard>
              )}

              {step === "skills" && (
                <CvCard title="Skills and more" subtitle="Add one item at a time and tap Add (or press Enter).">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <ChipField id="skills" label="Skills" placeholder="One skill, e.g. Customer service" hint="Add skills you can honestly demonstrate. Start typing for suggestions." suggestions={SKILL_SUGGESTIONS} chips={data.skills} onAdd={(text) => set("skills", addUnique(data.skills, text))} onRemove={(index) => set("skills", data.skills.filter((_, i) => i !== index))} />
                    <ChipField id="languages" label="Languages" placeholder="One language" levels={LANGUAGE_LEVELS} suggestions={LANGUAGE_SUGGESTIONS} chips={data.languages.map((item) => `${item.name} — ${item.level}`)} onAdd={(text, level) => set("languages", data.languages.some((item) => item.name.toLowerCase() === text.toLowerCase()) ? data.languages : [...data.languages, { name: text, level }])} onRemove={(index) => set("languages", data.languages.filter((_, i) => i !== index))} />
                    <ChipField id="certifications" label="Certificates and short courses" placeholder="One certificate or course" hint="Optional. Start typing for common certificates, or add your own." suggestions={CERTIFICATION_SUGGESTIONS} chips={data.certifications} onAdd={(text) => set("certifications", addUnique(data.certifications, text))} onRemove={(index) => set("certifications", data.certifications.filter((_, i) => i !== index))} />
                    <div className="sm:col-span-2">
                      <CheckField label="References available on request" checked={data.refsOnRequest} onChange={(checked) => set("refsOnRequest", checked)} />
                      {!data.refsOnRequest && (
                        <div id="cv-referees" tabIndex={-1} className="mt-3 space-y-5 outline-none">
                          {data.referees.map((item, index) => (
                            <RefereeEditor key={item.id} item={item} index={index} onChange={(patch) => updateReferee(item.id, patch)} onRemove={() => set("referees", data.referees.filter((entry) => entry.id !== item.id))} />
                          ))}
                          <button type="button" onClick={() => set("referees", [...data.referees, newReferee(takeId())])} className="flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-[var(--brand-orange)] py-3 text-sm font-semibold text-[var(--brand-orange)]">
                            <Plus size={16} weight="bold" aria-hidden="true" />
                            <span>Add a referee</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </CvCard>
              )}

              {step === "preview" && (
                <CvCard title="Your CV is ready to review" subtitle={`${data.style === "modern" ? "Modern" : "Traditional"} layout · ${sa ? "South Africa" : "International"} · A4 preview`}>
                  <p className="text-left text-sm text-muted-foreground">Check spelling, dates and contact details. Send it to ApexBytesHub on WhatsApp and we can polish and print it for you.</p>
                </CvCard>
              )}

              <div className="mt-5 flex gap-3">
                <button type="button" onClick={back} disabled={stepIndex === 0} className={`${PRIMARY_BUTTON} cv-secondary-button`}><span>Back</span></button>
                {step === "preview" ? (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" style={PRIMARY_STYLE} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-semibold">
                    <WhatsappLogo size={18} aria-hidden="true" />
                    <span>Send to ApexBytesHub</span>
                  </a>
                ) : (
                  <button key={shakeCount} type="button" onClick={next} style={PRIMARY_STYLE} className={`${PRIMARY_BUTTON} ${shakeCount ? "cv-shake" : ""}`}><span>Continue</span></button>
                )}
              </div>
            </FormContext.Provider>
          </section>

          <aside className="abh-card cv-preview-panel hidden min-w-0 p-5 lg:block">
            <div className="mb-4 text-sm">A4 preview · updates as you type</div>
            <CvPaper data={data} />
          </aside>

          {step === "preview" && (
            <div className="lg:hidden">
              <CvPaper data={data} />
            </div>
          )}
        </div>

        <ToolHelpAccordion title="CV Writer help" items={CV_HELP} />
      </main>
      <Footer />
    </div>
  )
                        } 
