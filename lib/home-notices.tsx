// lib/home-notices.tsx
// Homepage notices. Keep only time-sensitive updates that are supported by
// a current official source. Re-verify dates before changing this file.
import { Info, Megaphone, Buildings } from "@phosphor-icons/react"
import type { ElementType } from "react"
import type { HomeNotice } from "@/components/page-notice-bell"
import { OFFICIAL_NOTICE_RECORDS, type OfficialNoticeRecord } from "@/lib/home-notice-data"

const NOTICE_ICONS: Record<OfficialNoticeRecord["icon"], ElementType> = {
  info: Info,
  megaphone: Megaphone,
  buildings: Buildings,
}

// Official public-service updates. Shared by the home and services bells so
// both pages stay in step; re-verify every date against the linked source.
export const OFFICIAL_NOTICES: HomeNotice[] = OFFICIAL_NOTICE_RECORDS
  .filter((notice) => notice.isPublished !== false)
  .map(({ icon, ...notice }) => ({
    ...notice,
    Icon: NOTICE_ICONS[icon],
  }))

export const HOME_NOTICES: HomeNotice[] = OFFICIAL_NOTICES
