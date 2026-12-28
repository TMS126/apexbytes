import { describe, expect, it } from "vitest"
import { getFloatingSearchViewportLayout } from "./floating-search-widget-viewport"

describe("getFloatingSearchViewportLayout", () => {
  it("keeps the results panel within a normal-height viewport", () => {
    expect(getFloatingSearchViewportLayout(844)).toEqual({
      top: 96,
      dialogMaxHeight: 736,
      resultsMaxHeight: 464,
    })
  })

  it("reduces the results height when the virtual keyboard shortens the viewport", () => {
    expect(getFloatingSearchViewportLayout(320)).toEqual({
      top: 38,
      dialogMaxHeight: 270,
      resultsMaxHeight: 176,
    })
  })

  it("keeps its geometry aligned to a panned visual viewport and clamps tiny result areas to zero", () => {
    expect(getFloatingSearchViewportLayout(160, 48)).toEqual({
      top: 67,
      dialogMaxHeight: 129,
      resultsMaxHeight: 65,
    })
    expect(getFloatingSearchViewportLayout(64)).toEqual({
      top: 12,
      dialogMaxHeight: 40,
      resultsMaxHeight: 0,
    })
  })
})
