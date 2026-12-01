// components/tools/cv-education-editor.tsx
"use client"

import type { CvData, CvEducation } from "./cv-paper"
import { PROVINCES } from "./cv-paper"
import { CheckField, DateField, SearchableField, SelectField, TextField } from "./cv-fields"
import { useSaSchools } from "./use-sa-locations"
import {
  COUNTRY_OPTIONS,
  EDUCATION_LEVELS,
  FIELD_OF_STUDY_SUGGESTIONS,
  INSTITUTION_TYPES_INTERNATIONAL,
  INSTITUTION_TYPES_SA,
  INTERNATIONAL_QUALIFICATION_TYPES,
  SCHOOL_QUALIFICATIONS,
  SCHOOL_QUALIFICATION_TYPES,
  TERTIARY_QUALIFICATION_TYPES,
} from "@/lib/data/cv-options"
import { institutionsFor, programmesFor } from "@/lib/data/tertiary"
import type { TertiaryType } from "@/lib/data/tertiary"
import { institutionsForCountry } from "@/lib/data/institutions-intl"

export function EducationEditor({ item, index, canRemove, region, onChange, onRemove }: { item: CvEducation; index: number; canRemove: boolean; region: CvData["region"]; onChange: (patch: Partial<CvEducation>) => void; onRemove: () => void }) {
  const key = `edu-${item.id}`
  const sa = region === "sa"
  const schoolData = useSaSchools(sa && item.level === "school" ? item.province : "")
  const tertiaryTypes: TertiaryType[] = item.institutionType && item.institutionType !== "Other"
    ? [item.institutionType as TertiaryType]
    : ["University", "University of Technology", "TVET College", "Private Higher Education Institution"]
  const tertiaryOptions = sa && item.level === "tertiary"
    ? institutionsFor(item.province, tertiaryTypes).map((institution) => institution.name)
    : []
  const programmeOptions = sa && item.level === "tertiary" ? programmesFor(item.institution) : []
  const countryInstitutions = sa ? [] : institutionsForCountry(item.country)

  return (
    <div className="cv-role-panel">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Qualification {index + 1}</h3>
        {canRemove && <button type="button" onClick={onRemove} className="cv-remove-role"><span>Remove</span></button>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          id={`${key}-level`}
          label="What are you adding?"
          value={item.level}
          onChange={(value) => onChange({ level: value as CvEducation["level"], institution: "", institutionType: "", qualification: "", type: "" })}
          options={EDUCATION_LEVELS}
          allowEmpty={false}
          required
        />
        {sa ? (
          <SelectField
            id={`${key}-province`}
            label="Province"
            value={item.province}
            onChange={(value) => onChange({ province: value, institution: "", qualification: "" })}
            options={PROVINCES}
          />
        ) : (
          <SelectField
            id={`${key}-country`}
            label="Country of study"
            value={item.country}
            onChange={(value) => onChange({ country: value, institution: "", qualification: "" })}
            options={COUNTRY_OPTIONS}
          />
        )}

        {sa && item.level === "school" && (
          <>
            <SearchableField
              span2
              id={`cv-${key}-institution`}
              errorId={`${key}-institution`}
              label="School"
              value={item.institution}
              onChange={(value) => onChange({ institution: value, qualification: "" })}
              options={schoolData.options}
              loading={schoolData.loading}
              allowCustom
              required
              placeholder="Search for your school"
              searchPlaceholder="Type a school name…"
              hint={schoolData.error ?? (item.province ? "The list is the DBE 2023 school masterlist. If your school is missing or renamed, type its name." : "Choose a province to see its schools, or type your school name.")}
            />
            <SelectField id={`${key}-type`} label="Qualification type" value={item.type} onChange={(value) => onChange({ type: value })} options={SCHOOL_QUALIFICATION_TYPES} />
            <SelectField id={`${key}-qualification`} label="Qualification or grade" value={item.qualification} onChange={(value) => onChange({ qualification: value })} options={SCHOOL_QUALIFICATIONS} required />
          </>
        )}

        {sa && item.level === "tertiary" && (
          <>
            <SelectField
              id={`${key}-institutionType`}
              label="Institution type"
              value={item.institutionType}
              onChange={(value) => onChange({ institutionType: value, institution: "", qualification: "" })}
              options={INSTITUTION_TYPES_SA}
            />
            <span className="hidden sm:block" />
            <SearchableField
              span2
              id={`cv-${key}-institution`}
              errorId={`${key}-institution`}
              label="Institution"
              value={item.institution}
              onChange={(value) => onChange({ institution: value, qualification: "" })}
              options={tertiaryOptions}
              allowCustom
              required
              placeholder="Search universities, colleges or TVET colleges"
              searchPlaceholder="Type an institution name…"
              hint="Public universities, universities of technology, 50 public TVET colleges and selected private institutions. Type your institution if it is not listed."
            />
            <SearchableField
              span2
              id={`cv-${key}-qualification`}
              errorId={`${key}-qualification`}
              label="Course or field of study"
              value={item.qualification}
              onChange={(value) => onChange({ qualification: value })}
              options={programmeOptions}
              allowCustom
              required
              placeholder={item.institution ? "Search courses at this institution" : "Choose an institution first, or type your course"}
              searchPlaceholder="Type a course or field of study…"
              hint="Course availability differs by campus. Type your exact course if it is not listed."
            />
            <SelectField id={`${key}-type`} label="Qualification type" value={item.type} onChange={(value) => onChange({ type: value })} options={TERTIARY_QUALIFICATION_TYPES} />
          </>
        )}

        {sa && item.level === "other" && (
          <>
            <TextField span2 id={`${key}-institution`} label="Training provider" value={item.institution} onChange={(value) => onChange({ institution: value })} placeholder="Name of training provider" required />
            <TextField span2 id={`${key}-qualification`} label="Course or qualification" value={item.qualification} onChange={(value) => onChange({ qualification: value })} placeholder="Name of course or qualification" required />
            <SelectField id={`${key}-type`} label="Qualification type" value={item.type} onChange={(value) => onChange({ type: value })} options={TERTIARY_QUALIFICATION_TYPES} />
          </>
        )}

        {!sa && (
          <>
            <SelectField
              id={`${key}-institutionType`}
              label="Institution type"
              value={item.institutionType}
              onChange={(value) => onChange({ institutionType: value, institution: "" })}
              options={INSTITUTION_TYPES_INTERNATIONAL}
            />
            <SearchableField
              span2
              id={`cv-${key}-institution`}
              errorId={`${key}-institution`}
              label="School, college or university"
              value={item.institution}
              onChange={(value) => onChange({ institution: value })}
              options={countryInstitutions}
              allowCustom
              required
              placeholder={item.country ? `Search institutions in ${item.country}` : "Choose a country first, or type the name"}
              searchPlaceholder="Type an institution name…"
              hint={countryInstitutions.length > 0 ? `Suggestions for ${item.country}. Type your institution if it is not listed.` : "Type the full name of your institution. Choose a country above to see suggestions."}
            />
            <SearchableField
              span2
              id={`cv-${key}-qualification`}
              errorId={`${key}-qualification`}
              label="Course or field of study"
              value={item.qualification}
              onChange={(value) => onChange({ qualification: value })}
              options={FIELD_OF_STUDY_SUGGESTIONS}
              allowCustom
              required
              placeholder="Search a subject area"
              searchPlaceholder="Type a course or subject…"
              hint="Pick a common field or type the exact course name used in that country."
            />
            <SelectField id={`${key}-type`} label="Qualification type" value={item.type} onChange={(value) => onChange({ type: value })} options={INTERNATIONAL_QUALIFICATION_TYPES} />
          </>
        )}

        <DateField id={`${key}-startDate`} label="Start date" value={item.startDate} onChange={(value) => onChange({ startDate: value })} hint="Optional" initialView={item.endDate || undefined} />
        <DateField id={`${key}-endDate`} label="Completion date" value={item.endDate} onChange={(value) => onChange({ endDate: value })} min={item.startDate || undefined} disabled={item.current} initialView={item.startDate || undefined} />
        <CheckField span2 label="I am still studying here" checked={item.current} onChange={(checked) => onChange({ current: checked, endDate: checked ? "" : item.endDate })} />
        <TextField span2 multiline id={`${key}-notes`} label="Subjects or highlights" value={item.notes} onChange={(value) => onChange({ notes: value })} placeholder="Optional: main subjects, distinctions or achievements" />
      </div>
    </div>
  )
}
