// Seasonal decoration window for the logo's Christmas hat.
// South African time is UTC+2, so the hat stays up for the whole of
// 2 January 2027 and disappears at midnight SAST on 3 January.
const CHRISTMAS_HAT_START = new Date("2026-12-01T00:00:00+02:00")
const CHRISTMAS_HAT_END = new Date("2027-01-03T00:00:00+02:00")

export function isChristmasHatSeason(now: Date = new Date()): boolean {
  return now >= CHRISTMAS_HAT_START && now < CHRISTMAS_HAT_END
}
