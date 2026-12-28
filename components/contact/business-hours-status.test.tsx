// @vitest-environment happy-dom

import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { BusinessHoursStatus } from "./business-hours-status"

vi.mock("@/lib/sa-time", () => ({
  getBusinessStatus: vi.fn(),
}))

const getBusinessStatusMock = vi.mocked(getBusinessStatus)

const openAndClosedStatus: BusinessStatus = {
  isHoliday: false,
  holidayName: null,
  printAndDoc: { open: true, label: "closes at 20:00" },
  techDesignEservice: { open: false, label: "opens tomorrow at 09:00" },
  greeting: "afternoon",
}

const beforeOpeningStatus: BusinessStatus = {
  ...openAndClosedStatus,
  printAndDoc: { open: false, label: "opens today at 07:00" },
}

let root: Root | null = null
let container: HTMLDivElement

beforeEach(() => {
  Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
    configurable: true,
    value: true,
  })
  vi.useFakeTimers()
  getBusinessStatusMock.mockReset()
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
  vi.useRealTimers()
})

describe("BusinessHoursStatus", () => {
  it("renders each hub group's current state and next change", async () => {
    getBusinessStatusMock.mockReturnValue(openAndClosedStatus)

    await act(async () => root?.render(<BusinessHoursStatus />))

    expect(getBusinessStatusMock).toHaveBeenCalledTimes(1)
    expect(container.textContent).toContain("Current status")
    expect(container.textContent).toContain("Print Hub · Document Hub")
    expect(container.textContent).toContain("Open")
    expect(container.textContent).toContain("closes at 20:00")
    expect(container.textContent).toContain("Tech Hub · Design Hub · E-Service Hub")
    expect(container.textContent).toContain("Closed")
    expect(container.textContent).toContain("opens tomorrow at 09:00")
  })

  it("refreshes the displayed state every minute", async () => {
    getBusinessStatusMock
      .mockReturnValueOnce(beforeOpeningStatus)
      .mockReturnValue(openAndClosedStatus)

    await act(async () => root?.render(<BusinessHoursStatus />))
    expect(container.textContent).toContain("opens today at 07:00")

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(getBusinessStatusMock).toHaveBeenCalledTimes(2)
    expect(container.textContent).toContain("closes at 20:00")
  })

  it("shows that Print and Document remain open on a public holiday", async () => {
    getBusinessStatusMock.mockReturnValue({
      ...openAndClosedStatus,
      isHoliday: true,
      holidayName: "Christmas Day",
      techDesignEservice: { open: false, label: "Christmas Day" },
    })

    await act(async () => root?.render(<BusinessHoursStatus />))

    expect(container.textContent).toContain("Today is Christmas Day — still open as usual")
    expect(container.textContent).toContain("Closed")
    expect(container.textContent).toContain("Christmas Day")
  })

  it("clears its refresh timer when unmounted", async () => {
    getBusinessStatusMock.mockReturnValue(openAndClosedStatus)
    await act(async () => root?.render(<BusinessHoursStatus />))

    await act(async () => {
      root?.unmount()
      root = null
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(getBusinessStatusMock).toHaveBeenCalledTimes(1)
  })
})
