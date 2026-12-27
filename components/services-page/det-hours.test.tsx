// @vitest-environment happy-dom

import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { HUBS } from "@/lib/data"
import { HomeHubCard } from "@/components/home-hub-card"
import { DesktopHubCard } from "./desktop-hub-card"
import { MobileHubCard } from "./mobile-hub-card"
import { DetHubAccessGate } from "./det-hours"
import { isDetFrameworkHub } from "./det-framework"

vi.mock("@/lib/sa-time", () => ({
  getBusinessStatus: vi.fn(),
}))

const getBusinessStatusMock = vi.mocked(getBusinessStatus)
const closedStatus: BusinessStatus = {
  isHoliday: false,
  holidayName: null,
  printAndDoc: { open: true, label: "closes at 20:00" },
  techDesignEservice: { open: false, label: "opens tomorrow at 09:00" },
  greeting: "afternoon",
}
const openStatus: BusinessStatus = {
  ...closedStatus,
  techDesignEservice: { open: true, label: "closes at 17:00" },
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

describe("DET framework closing hours", () => {
  it("limits the schedule gate to Design, E-Services, and Tech", () => {
    expect(["design", "eservice", "tech"].every((hubId) => isDetFrameworkHub(hubId as "design" | "eservice" | "tech"))).toBe(true)
    expect(isDetFrameworkHub("print")).toBe(false)
    expect(isDetFrameworkHub("doc")).toBe(false)
  })

  it("replaces a closed DET hub route with an accessible closed-hours notice", async () => {
    getBusinessStatusMock.mockReturnValue(closedStatus)

    await act(async () => root?.render(
      <DetHubAccessGate hubId="design"><p>Design service content</p></DetHubAccessGate>,
    ))

    expect(container.textContent).toContain("Design Hub is unavailable right now")
    expect(container.textContent).toContain("Closed now · opens tomorrow at 09:00")
    expect(container.textContent).not.toContain("Design service content")
    expect(container.querySelector('[role="status"]')).not.toBeNull()
  })

  it("shows DET service content while the group is open", async () => {
    getBusinessStatusMock.mockReturnValue(openStatus)

    await act(async () => root?.render(
      <DetHubAccessGate hubId="eservice"><p>E-Service content</p></DetHubAccessGate>,
    ))

    expect(container.textContent).toContain("E-Service content")
    expect(container.textContent).not.toContain("unavailable right now")
  })

  it("does not block Print or Document hubs when DET is closed", async () => {
    getBusinessStatusMock.mockReturnValue(closedStatus)

    await act(async () => root?.render(
      <>
        <DetHubAccessGate hubId="print"><p>Print content remains available</p></DetHubAccessGate>
        <DetHubAccessGate hubId="doc"><p>Document content remains available</p></DetHubAccessGate>
      </>,
    ))

    expect(container.textContent).toContain("Print content remains available")
    expect(container.textContent).toContain("Document content remains available")
    expect(container.textContent).not.toContain("unavailable right now")
  })

  it("greys out and disables the DET cards on home and services pages", async () => {
    getBusinessStatusMock.mockReturnValue(closedStatus)
    const onClick = vi.fn()
    const closedLabel = "Closed · opens tomorrow at 09:00"

    await act(async () => root?.render(
      <div>
        <HomeHubCard hubId="design" />
        <MobileHubCard hubId="design" hub={HUBS.design} accent="#a55" hubHasBulk={false} hubHasNotice={false} available={false} closedLabel={closedLabel} onClick={onClick} />
        <DesktopHubCard hubId="design" hub={HUBS.design} hubHasBulk={false} hubHasNotice={false} available={false} closedLabel={closedLabel} onClick={onClick} />
      </div>,
    ))

    const disabledButtons = container.querySelectorAll<HTMLButtonElement>('button[data-hub="design"]')
    expect(disabledButtons).toHaveLength(2)
    for (const button of disabledButtons) {
      expect(button.disabled).toBe(true)
      expect(button.className).toContain("opacity-55")
      button.click()
    }
    expect(onClick).not.toHaveBeenCalled()
    expect(container.textContent).toContain(closedLabel)
    expect(container.querySelector('a[href="/services/design"]')).toBeNull()
  })

  it("rechecks availability every minute and unlocks a hub when hours begin", async () => {
    getBusinessStatusMock
      .mockReturnValueOnce(closedStatus)
      .mockReturnValue(openStatus)

    await act(async () => root?.render(
      <DetHubAccessGate hubId="tech"><p>Tech service content</p></DetHubAccessGate>,
    ))
    expect(container.textContent).toContain("Closed now")

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(container.textContent).toContain("Tech service content")
  })
})
