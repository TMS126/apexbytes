import type { Metadata } from "next"
import { EserviceUpdateReview } from "@/components/admin/eservice-update-review"

export const metadata: Metadata = {
  title: "Private eServices Update Review",
  robots: { index: false, follow: false },
}

export default function EserviceUpdateReviewPage() {
  return <EserviceUpdateReview />
}
