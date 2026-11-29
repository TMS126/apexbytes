// components/contact/field-error-tooltip.tsx
"use client"

import { ErrorAlert } from "@/components/ui/error-alert"

/** Contact-page field error, now on the same warning surface as every form. */
export function FieldErrorTooltip({ message, id }: { message: string; id?: string }) {
  return (
    <ErrorAlert id={id} variant="compact" className="mt-2">
      {message}
    </ErrorAlert>
  )
}
