import { describe, expect, it } from "vitest"
import { formatAspectRatio } from "./utils"

describe("formatAspectRatio", () => {
  it("recognizes common landscape and portrait ratios", () => {
    expect(formatAspectRatio(4032, 3024)).toBe("4:3")
    expect(formatAspectRatio(1080, 1920)).toBe("9:16")
  })

  it("falls back to a readable decimal ratio", () => {
    expect(formatAspectRatio(1000, 777)).toBe("1.29:1")
  })

  it("handles invalid dimensions safely", () => {
    expect(formatAspectRatio(0, 100)).toBe("—")
  })
})
