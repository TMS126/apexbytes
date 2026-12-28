// @vitest-environment happy-dom

import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { InlineSearchBar } from "./search-bar"

let root: Root | null = null
let container: HTMLDivElement

beforeEach(() => {
  Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
    configurable: true,
    value: true,
  })
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })))
  vi.stubGlobal("visualViewport", {
    height: 100,
    offsetTop: 0,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  if (root) {
    await act(async () => root?.unmount())
    root = null
  }
  container.remove()
  document.querySelectorAll(".abh-reference-search-results").forEach((panel) => panel.remove())
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("InlineSearchBar mobile no-results panel", () => {
  it("caps the no-results message to the visible space and lets it scroll", async () => {
    await act(async () => root?.render(<InlineSearchBar onSelect={vi.fn()} />))

    const anchor = container.firstElementChild as HTMLDivElement
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      x: 16,
      y: 20,
      width: 300,
      height: 48,
      top: 20,
      right: 316,
      bottom: 50,
      left: 16,
      toJSON: () => ({}),
    } as DOMRect)

    const input = container.querySelector<HTMLInputElement>("#inline-search-input")
    expect(input).not.toBeNull()
    await act(async () => {
      input?.focus()
      const valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set
      valueSetter?.call(input, "__definitely_no_service_matches_1245__")
      input?.dispatchEvent(new window.Event("input", { bubbles: true }))
    })

    const panel = document.querySelector(".abh-reference-search-results")
    const messageContainer = panel?.querySelector("div") as HTMLDivElement | null
    expect(panel?.textContent).toContain("No services found")
    expect(messageContainer?.style.maxHeight).toBe("32px")
    expect(messageContainer?.className).toContain("overflow-y-auto")
  })

  it("opens the no-results panel above the input when the space below would be too small", async () => {
    const visualViewport = window.visualViewport as unknown as { height: number }
    visualViewport.height = 400
    await act(async () => root?.render(<InlineSearchBar onSelect={vi.fn()} />))

    const anchor = container.firstElementChild as HTMLDivElement
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      x: 16,
      y: 302,
      width: 300,
      height: 48,
      top: 302,
      right: 316,
      bottom: 350,
      left: 16,
      toJSON: () => ({}),
    } as DOMRect)

    const input = container.querySelector<HTMLInputElement>("#inline-search-input")
    expect(input).not.toBeNull()
    await act(async () => {
      input?.focus()
      const valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set
      valueSetter?.call(input, "__definitely_no_service_matches_1245__")
      input?.dispatchEvent(new window.Event("input", { bubbles: true }))
    })

    const panel = document.querySelector(".abh-reference-search-results") as HTMLDivElement | null
    const messageContainer = panel?.querySelector("div") as HTMLDivElement | null
    expect(panel?.textContent).toContain("No services found")
    expect(panel?.style.top).toBe("")
    expect(panel?.style.bottom).not.toBe("")
    expect(messageContainer?.style.maxHeight).toBe("284px")
  })
})
