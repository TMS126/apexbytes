// components/tools/cv-fields.tsx
"use client"

import { createContext, useContext, useState } from "react"
import type { ComponentProps } from "react"
import { X } from "@phosphor-icons/react"
import { ErrorAlert } from "@/components/ui/error-alert"
import { DatePicker } from "./date-picker"
import { SearchableSelect } from "./searchable-select"

export type Option = string | { value: string; label: string }
const optionValue = (option: Option) => (typeof option === "string" ? option : option.value)
const optionLabel = (option: Option) => (typeof option === "string" ? option : option.label)

export const FormContext = createContext<{ attempted: boolean; errors: Record<string, string> }>({ attempted: false, errors: {} })
export function useFieldError(id: string) {
  const { attempted, errors } = useContext(FormContext)
  return attempted ? errors[id] : undefined
}

export const PRIMARY_BUTTON = "min-h-12 flex-1 rounded-full px-5 font-semibold disabled:opacity-45"
export const PRIMARY_STYLE = { backgroundColor: "var(--brand-orange)", color: "var(--on-brand-orange)" }

export function ErrorText({ error }: { error?: string }) {
  if (!error) return null
  return <ErrorAlert variant="compact" className="mt-1.5">{error}</ErrorAlert>
}

export function TextField({ id, label, value, onChange, placeholder, hint, type = "text", required = false, multiline = false, span2 = false, inputMode }: {
  id: string; label: string; value: string; onChange: (value: string) => void; placeholder: string; hint?: string
  type?: string; required?: boolean; multiline?: boolean; span2?: boolean; inputMode?: "numeric" | "tel" | "email" | "text"
}) {
  const error = useFieldError(id)
  const valid = Boolean(value.trim()) && !error
  return (
    <label className={`cv-editor-field block text-left text-sm font-medium text-foreground ${span2 ? "sm:col-span-2" : ""} ${valid ? "cv-editor-field-valid" : ""}`} htmlFor={`cv-${id}`}>
      <span className="mb-2 block">{label}{required ? " *" : ""}</span>
      {multiline ? (
        <textarea id={`cv-${id}`} aria-invalid={error ? true : undefined} aria-required={required || undefined} required={required} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={4} />
      ) : (
        <input id={`cv-${id}`} aria-invalid={error ? true : undefined} aria-required={required || undefined} required={required} type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      )}
      {hint && <span className="mt-1.5 block text-xs font-normal text-muted-foreground">{hint}</span>}
      <ErrorText error={error} />
    </label>
  )
}

export function SelectField({ id, label, value, onChange, options, required = false, allowEmpty = true, span2 = false }: {
  id: string; label: string; value: string; onChange: (value: string) => void; options: Option[]; required?: boolean; allowEmpty?: boolean; span2?: boolean
}) {
  const error = useFieldError(id)
  const valid = Boolean(value.trim()) && !error
  return (
    <label className={`cv-editor-field block text-left text-sm font-medium text-foreground ${span2 ? "sm:col-span-2" : ""} ${valid ? "cv-editor-field-valid" : ""}`} htmlFor={`cv-${id}`}>
      <span className="mb-2 block">{label}{required ? " *" : ""}</span>
      <select id={`cv-${id}`} aria-invalid={error ? true : undefined} value={value} onChange={(event) => onChange(event.target.value)}>
        {allowEmpty && <option value="">Choose one</option>}
        {options.map((option) => <option key={optionValue(option)} value={optionValue(option)}>{optionLabel(option)}</option>)}
      </select>
      <ErrorText error={error} />
    </label>
  )
}

export function SearchableField({ errorId, ...props }: ComponentProps<typeof SearchableSelect> & { errorId: string }) {
  const error = useFieldError(errorId)
  return <SearchableSelect {...props} error={error} />
}

export function DateField({ id, label, value, onChange, required = false, mode = "month", min, max, hint, initialView, disabled = false, placeholder }: {
  id: string; label: string; value: string; onChange: (value: string) => void; required?: boolean; mode?: "day" | "month"
  min?: string; max?: string; hint?: string; initialView?: string; disabled?: boolean; placeholder?: string
}) {
  const error = useFieldError(id)
  return (
    <div className={`block text-left text-sm font-medium text-foreground ${disabled ? "opacity-50" : ""}`}>
      <label htmlFor={`cv-${id}`} className="mb-2 block">{label}{required ? " *" : ""}</label>
      {disabled ? (
        <div className="flex min-h-12 items-center px-3.5 text-sm text-muted-foreground" style={{ border: "1px solid color-mix(in srgb, var(--foreground) 22%, transparent)", borderRadius: "var(--ui-radius-control)" }}>Present</div>
      ) : (
        <DatePicker id={`cv-${id}`} value={value} onChange={onChange} mode={mode} min={min} max={max} initialView={initialView} invalid={Boolean(error)} placeholder={placeholder ?? (mode === "month" ? "Choose month and year" : "Choose a date")} />
      )}
      {hint && <span className="mt-1.5 block text-xs font-normal text-muted-foreground">{hint}</span>}
      <ErrorText error={error} />
    </div>
  )
}

export function CheckField({ label, checked, onChange, span2 = false }: { label: string; checked: boolean; onChange: (checked: boolean) => void; span2?: boolean }) {
  return (
    <label className={`flex min-h-10 items-center gap-2.5 text-left text-sm text-foreground ${span2 ? "sm:col-span-2" : ""}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4 accent-[var(--brand-orange)]" />
      <span>{label}</span>
    </label>
  )
}

export function ChipField({ id, label, hint, placeholder, chips, required = false, levels, suggestions, onAdd, onRemove }: {
  id: string; label: string; hint?: string; placeholder: string; chips: string[]; required?: boolean
  levels?: string[]; suggestions?: string[]; onAdd: (text: string, level: string) => void; onRemove: (index: number) => void
}) {
  const error = useFieldError(id)
  const [draft, setDraft] = useState("")
  const [level, setLevel] = useState(levels?.[1] ?? "")
  const add = () => {
    const text = draft.trim()
    if (!text) return
    onAdd(text, level)
    setDraft("")
  }
  return (
    <div className="sm:col-span-2 text-left text-sm font-medium text-foreground">
      <label htmlFor={`cv-${id}`} className="mb-2 block">{label}{required ? " *" : ""}</label>
      <div className={levels ? "grid grid-cols-2 gap-2 sm:flex" : "flex gap-2"}>
        <div className={`cv-editor-field min-w-0 ${levels ? "col-span-2 sm:flex-1" : "flex-1"}`}>
          <input
            id={`cv-${id}`}
            list={suggestions ? `cv-${id}-suggestions` : undefined}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            value={draft}
            placeholder={placeholder}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                add()
              }
            }}
          />
          {suggestions ? (
            <datalist id={`cv-${id}-suggestions`}>
              {suggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}
            </datalist>
          ) : null}
        </div>
        {levels && (
          <div className="cv-editor-field w-full min-w-0 sm:w-36 sm:shrink-0">
            <select aria-label={`${label} level`} value={level} onChange={(event) => setLevel(event.target.value)}>
              {levels.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        )}
        <button type="button" onClick={add} className={`cv-secondary-button shrink-0 px-4 text-sm font-semibold ${levels ? "w-full sm:w-auto" : ""}`}><span>Add</span></button>
      </div>
      {hint && <span className="mt-1.5 block text-xs font-normal text-muted-foreground">{hint}</span>}
      <ErrorText error={error} />
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((chip, index) => (
            <span key={`${chip}-${index}`} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-foreground">
              <span>{chip}</span>
              <button type="button" aria-label={`Remove ${chip}`} onClick={() => onRemove(index)} className="abh-close-x-hover flex size-5 items-center justify-center text-muted-foreground"><X size={13} weight="bold" aria-hidden="true" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
