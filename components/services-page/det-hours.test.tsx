// @vitest-environment happy-dom

import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getBusinessStatus, type BusinessStatus } from "@/lib/sa-time"
import { HUBS } from "@/lib/data"
import { HomeHubCard } from "@/components/home-hub-card"
import { DesktopHubCard } from "./desktop-hub-card"
import { MobileHubCard } from "./mobile-hub-card"
import { DetHubAvailabilityNotice } from "./det-hours"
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
  it("limits the closing-hours information to Design, E-Services, and Tech", () => {
    expect(["design", "eservice", "tech"].every((hubId) => isDetFrameworkHub(hubId as "design" | "eservice" | "tech"))).toBe(true)
    expect(isDetFrameworkHub("print")).toBe(false)
    expect(isDetFrameworkHub("doc")).toBe(false)
  })

  it("keeps a closed DET hub usable and adds an accessible closed-hours notice", async () => {
    getBusinessStatusMock.mockReturnValue(closedStatus)

    await act(async () => root?.render(
      <DetHubAvailabilityNotice hubId="design"><p>Design service content</p></DetHubAvailabilityNotice>,
    ))

    expect(container.textContent).toContain("This Design Hub is currently closed · opens tomorrow at 09:00")
    expect(container.textContent).toContain("Design service content")
    expect(container.textContent).toContain("browse and use this hub normally")
    expect(container.querySelector('[role="status"]')).not.toBeNull()
  })

  it("shows DET service content without a closure message while open", async () => {
    getBusinessStatusMock.mockReturnValue(openStatus)

    await act(async () => root?.render(
      <DetHubAvailabilityNotice hubId="eservice"><p>E-Service content</p></DetHubAvailabilityNotice>,
    ))

    expect(container.textContent).toContain("E-Service content")
    expect(container.textContent).not.toContain("currently closed")
  })

  it("does not add DET closing information to Print or Document hubs", async () => {
    getBusinessStatusMock.mockReturnValue(closedStatus)

    await act(async () => root?.render(
      <>
        <DetHubAvailabilityNotice hubId="print"><p>Print content remains available</p></DetHubAvailabilityNotice>
        <DetHubAvailabilityNotice hubId="doc"><p>Document content remains available</p></DetHubAvailabilityNotice>
      </>,
    ))

    expect(container.textContent).toContain("Print content remains available")
    expect(container.textContent).toContain("Document content remains available")
    expect(container.textContent).not.toContain("currently closed")
  })

  it("keeps closed DET cards interactive and visibly labels their status", async () => {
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

    const hubButtons = container.querySelectorAll<HTMLButtonElement>('button[data-hub="design"]')
    expect(hubButtons).toHaveLength(2)
    for (const button of hubButtons) {
      expect(button.disabled).toBe(false)
      expect(button.className).not.toContain("opacity-55")
      button.click()
    }
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(container.textContent).toContain(closedLabel)
    expect(container.querySelector('a[href="/services/design"]')).not.toBeNull()
  })

  it("updates the closed-hours notice when the hub opens", async () => {
    getBusinessStatusMock
      .mockReturnValueOnce(closedStatus)
      .mockReturnValue(openStatus)

    await act(async () => root?.render(
      <DetHubAvailabilityNotice hubId="tech"><p>Tech service content</p></DetHubAvailabilityNotice>,
    ))
    expect(container.textContent).toContain("currently closed")
    expect(container.textContent).toContain("Tech service content")

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(container.textContent).not.toContain("currently closed")
    expect(container.textContent).toContain("Tech service content")
  })
})
