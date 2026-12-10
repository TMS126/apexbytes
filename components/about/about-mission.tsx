// components/about/about-mission.tsx
"use client"

import { EditorialActionPanel } from "@/components/editorial-action-panel"

export function AboutMission() {
  return (
    <EditorialActionPanel
      ariaLabel="Our mission"
      titleId="mission-title"
      badgeText="Our Mission"
      title="Bridging the digital gap — one person at a time."
      description="ApexBytesHub is that bridge — printing, design, IT support, and government services brought to people who need them most, in a community that deserves better access."
      actions={[
        {
          label: "See All Services",
          href: "/services",
          className: "w-full sm:w-[184px]",
        },
        {
          label: "Get in Touch",
          href: "/contact",
          className: "w-full sm:w-[184px]",
        },
      ]}
    />
  )
}
