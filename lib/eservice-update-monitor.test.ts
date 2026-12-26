import { describe, expect, it } from "vitest"
import { getEserviceMonitorSources, normalizeHtmlText, resolveEserviceNoticeCategory } from "./eservice-update-monitor"
import { OFFICIAL_NOTICES } from "./home-notices"

describe("eServices notice-bell source monitor", () => {
  it("normalizes readable HTML while ignoring scripts, styles, and markup noise", () => {
    expect(normalizeHtmlText("<main><h1>Service&nbsp; update</h1><script>dynamic()</script><style>.hidden{}</style><p>New &amp; useful</p></main>"))
      .toBe("Service update New & useful")
  })

  it("only monitors HTTPS official sources already linked in official notices", () => {
    const sources = getEserviceMonitorSources()
    expect(sources).toHaveLength(11)
    expect(sources.every((source) => source.sourceUrl.startsWith("https://"))).toBe(true)
    expect(sources.every((source) => /(^|\.)((gov\.za)|(nsfas\.org\.za)|(sars\.gov\.za)|(dpsa\.gov\.za)|(sassa\.gov\.za))$/i.test(new URL(source.sourceUrl).hostname))).toBe(true)
    expect(sources.some((source) => source.id === "nsfas-nplus-appeal-propensity-form" && source.relatedCatalogItems.includes("NSFAS Funding Appeal"))).toBe(true)
    expect(sources.find((source) => source.id === "sars-trust-itr12t-returns-2027-01")?.category).toBe("SARS")
    expect(sources.every((source) => !Object.hasOwn(source, "price"))).toBe(true)
  })

  it("keeps undated guidance out of public bells without removing its source from monitoring", () => {
    expect(OFFICIAL_NOTICES.some((notice) => notice.id === "nsfas-nplus-appeal-propensity-form")).toBe(false)
    expect(getEserviceMonitorSources().some((source) => source.id === "nsfas-nplus-appeal-propensity-form")).toBe(true)
    expect(OFFICIAL_NOTICES.find((notice) => notice.id === "nsfas-2027-funding-applications-update-2026-12-10")?.relatedSources)
      .toHaveLength(2)
    expect(OFFICIAL_NOTICES.find((notice) => notice.id === "home-affairs-smart-id-naturalised-permanent-residents-2026-12-04")?.relatedSources)
      .toHaveLength(1)
  })

  it("recovers service categories for legacy generic feed entries", () => {
    expect(resolveEserviceNoticeCategory(
      "sars-trust-itr12t-returns-2027-01:abc123",
      "https://www.sars.gov.za/businesses-and-employers/trusts/",
      "Official eServices updates",
    )).toBe("SARS")
    expect(resolveEserviceNoticeCategory("unmapped-update", "https://www.gov.za/news", "Official eServices updates"))
      .toBe("Official eServices updates")
  })
})
