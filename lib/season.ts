// Seasonal decoration window for the logo's Christmas hat.
// Keep the hat visible through 2 January in South African Standard Time.
const CHRISTMAS_HAT_START = new Date("2026-12-01T00:00:00+02:00")
const CHRISTMAS_HAT_END = new Date("2027-01-03T00:00:00+02:00")

export function isChristmasHatSeason(now: Date = new Date()): boolean {
  return now >= CHRISTMAS_HAT_START && now < CHRISTMAS_HAT_END
}
