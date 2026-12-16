import { describe, expect, it } from "vitest"
import { getEserviceMonitorSources, normalizeHtmlText } from "./eservice-update-monitor"

describe("eServices notice-bell source monitor", () => {
  it("normalizes readable HTML while ignoring scripts, styles, and markup noise", () => {
    expect(normalizeHtmlText("<main><h1>Service&nbsp; update</h1><script>dynamic()</script><style>.hidden{}</style><p>New &amp; useful</p></main>"))
      .toBe("Service update New & useful")
  })

  it("only monitors HTTPS official sources already linked in official notices", () => {
    const sources = getEserviceMonitorSources()
    expect(sources.length).toBeGreaterThan(0)
    expect(sources.every((source) => source.sourceUrl.startsWith("https://"))).toBe(true)
    expect(sources.every((source) => /(^|\.)((gov\.za)|(nsfas\.org\.za)|(sars\.gov\.za)|(dpsa\.gov\.za)|(sassa\.gov\.za))$/i.test(new URL(source.sourceUrl).hostname))).toBe(true)
    expect(sources.some((source) => source.id === "nsfas-nplus-appeal-propensity-form" && source.relatedCatalogItems.includes("NSFAS Funding Appeal"))).toBe(true)
    expect(sources.every((source) => !Object.hasOwn(source, "price"))).toBe(true)
  })
})
