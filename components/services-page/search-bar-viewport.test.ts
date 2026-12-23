// components/services-page/search-bar-viewport.test.ts
import { describe, expect, it } from "vitest"
import { clampAnchorToViewport, getMobileSearchResultsMaxHeight, getMobileSearchResultsPlacement } from "./search-bar-viewport"

describe("getMobileSearchResultsMaxHeight", () => {
  it("caps the dropdown at its standard height when there is ample room", () => {
    expect(getMobileSearchResultsMaxHeight(250, 800)).toBe(320)
  })

  it("uses only the visible space below the anchor when the visual viewport is short or offset", () => {
    expect(getMobileSearchResultsMaxHeight(400, 300, 200)).toBe(82)
  })

  it("returns zero rather than forcing a panel beyond the visible viewport", () => {
    expect(getMobileSearchResultsMaxHeight(490, 300, 200)).toBe(0)
  })
})

describe("getMobileSearchResultsPlacement", () => {
  it("keeps the usual downward opening when there is usable room below", () => {
    expect(getMobileSearchResultsPlacement(100, 148, 600)).toEqual({
      opensDown: true,
      maxHeight: 320,
    })
  })

  it("opens above when the keyboard leaves too little room below but enough room above", () => {
    expect(getMobileSearchResultsPlacement(302, 350, 400)).toEqual({
      opensDown: false,
      maxHeight: 284,
    })
  })

  it("uses the side with more available space if neither side reaches the preferred minimum", () => {
    expect(getMobileSearchResultsPlacement(20, 50, 100)).toEqual({
      opensDown: true,
      maxHeight: 32,
    })
  })
})

describe("clampAnchorToViewport", () => {
  it("leaves an on-screen anchor unchanged", () => {
    expect(clampAnchorToViewport(250, 300, 800)).toEqual({ top: 250, bottom: 300 })
  })

  it("pulls an anchor below a keyboard-reduced viewport back to its edge", () => {
    expect(clampAnchorToViewport(269, 303, 220)).toEqual({ top: 220, bottom: 220 })
  })

  it("respects the viewport offset when the anchor is scrolled above it", () => {
    expect(clampAnchorToViewport(-331, -297, 400, 100)).toEqual({ top: 100, bottom: 100 })
  })

  it("collapses safely in a zero-height viewport", () => {
    expect(clampAnchorToViewport(250, 300, 0)).toEqual({ top: 0, bottom: 0 })
  })
})
