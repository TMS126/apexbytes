import { BackPill } from "@/components/back-pill"

export function ToolBackLink() {
  return (
    <BackPill
      href="/tools#tool-grid"
      label="Back to tools"
      ariaLabel="Back to all tools"
      className="mx-auto mb-8 flex"
    />
  )
}
