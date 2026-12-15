// components/tools/cv-editors.tsx
"use client"

import { todayValue } from "./date-picker"
import type { CvReferee, CvRole } from "./cv-paper"
import { CheckField, DateField, SelectField, TextField } from "./cv-fields"
import { EMPLOYMENT_TYPES } from "@/lib/data/cv-options"

export function RoleEditor({ role, index, canRemove, onChange, onRemove }: { role: CvRole; index: number; canRemove: boolean; onChange: (patch: Partial<CvRole>) => void; onRemove: () => void }) {
  const key = `role-${role.id}`
  const thisMonth = todayValue("month")
  return (
    <div className="cv-role-panel">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Role {index + 1}</h3>
        {canRemove && <button type="button" onClick={onRemove} className="cv-remove-role"><span>Remove</span></button>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id={`${key}-title`} label="Job title" value={role.title} onChange={(value) => onChange({ title: value })} placeholder="Your job title" required />
        <TextField id={`${key}-company`} label="Employer" value={role.company} onChange={(value) => onChange({ company: value })} placeholder="Company or organisation" hint="Optional" />
        <SelectField id={`${key}-employmentType`} label="Employment type" value={role.employmentType} onChange={(value) => onChange({ employmentType: value })} options={EMPLOYMENT_TYPES} />
        <span className="hidden sm:block" />
        <DateField id={`${key}-startDate`} label="Start date" value={role.startDate} onChange={(value) => onChange({ startDate: value })} max={thisMonth} initialView={thisMonth} hint="Optional" />
        <DateField id={`${key}-endDate`} label="End date" value={role.endDate} onChange={(value) => onChange({ endDate: value })} min={role.startDate || undefined} max={thisMonth} initialView={role.startDate || thisMonth} disabled={role.current} hint="Optional" />
        <CheckField span2 label="I currently work here" checked={role.current} onChange={(checked) => onChange({ current: checked, endDate: checked ? "" : role.endDate })} />
        <TextField span2 multiline id={`${key}-responsibilities`} label="Responsibilities and achievements" value={role.responsibilities} onChange={(value) => onChange({ responsibilities: value })} placeholder="Write one responsibility or achievement per line" hint="Start each line with an action word and use real numbers only if you can back them up." />
      </div>
    </div>
  )
}

export function RefereeEditor({ item, index, onChange, onRemove }: { item: CvReferee; index: number; onChange: (patch: Partial<CvReferee>) => void; onRemove: () => void }) {
  const key = `ref-${item.id}`
  return (
    <div className="cv-role-panel">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Referee {index + 1}</h3>
        <button type="button" onClick={onRemove} className="cv-remove-role"><span>Remove</span></button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id={`${key}-name`} label="Full name" value={item.name} onChange={(value) => onChange({ name: value })} placeholder="Referee's name" required />
        <TextField id={`${key}-position`} label="Position and company" value={item.position} onChange={(value) => onChange({ position: value })} placeholder="Their job title and employer" />
        <TextField id={`${key}-phone`} label="Phone number" value={item.phone} onChange={(value) => onChange({ phone: value })} placeholder="Their contact number" type="tel" required />
        <TextField id={`${key}-email`} label="Email address" value={item.email} onChange={(value) => onChange({ email: value })} placeholder="Optional" type="email" />
      </div>
    </div>
  )
} 
