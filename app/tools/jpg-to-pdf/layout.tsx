// app/tools/jpg-to-pdf/layout.tsx
// The page itself is a client component, so its unique metadata lives here.
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Convert JPG to PDF Online",
  description: "Convert JPG, JPEG, PNG or WEBP images into a PDF in your browser. Reorder, rotate and crop files without uploading them.",
  path: "/tools/jpg-to-pdf",
})

export default function JpgToPdfLayout({ children }: { children: React.ReactNode }) {
  return children
}
