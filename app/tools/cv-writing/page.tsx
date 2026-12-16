import type { Metadata } from "next"
import { ToolForm } from "@/components/tools/tool-form"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Online CV Writer",
  description: "Build a clear CV online with work history, skills and education. ApexBytesHub also offers CV creation and job-application help in South Africa.",
  path: "/tools/cv-writing",
})

// CV writing tool route.
export default function CvWritingPage() {
  return <ToolForm mode="cv" />
}
