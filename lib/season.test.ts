import { describe, expect, it } from "vitest"
import { isChristmasHatSeason } from "./season"

describe("isChristmasHatSeason", () => {
  it("stays off before December", () => {
    expect(isChristmasHatSeason(new Date("2026-11-30T23:59:59+02:00"))).toBe(false)
  })

  it("starts on 1 December", () => {
    expect(isChristmasHatSeason(new Date("2026-12-01T00:00:00+02:00"))).toBe(true)
    expect(isChristmasHatSeason(new Date("2026-12-25T12:00:00+02:00"))).toBe(true)
  })

  it("stays up through the end of 2 January 2027", () => {
    expect(isChristmasHatSeason(new Date("2027-01-02T23:59:59+02:00"))).toBe(true)
  })

  it("comes down at midnight SAST on 3 January 2027", () => {
    expect(isChristmasHatSeason(new Date("2027-01-03T00:00:00+02:00"))).toBe(false)
    expect(isChristmasHatSeason(new Date("2027-12-25T12:00:00+02:00"))).toBe(false)
  })
})
