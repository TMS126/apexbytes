// components/tools/cv-steps.ts
export const STEPS = [
  { id: "style", label: "Style" },
  { id: "details", label: "Details" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "preview", label: "Preview" },
] as const
export type StepId = (typeof STEPS)[number]["id"]
