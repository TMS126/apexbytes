import { describe, expect, it } from "vitest"
import { EMPTY_CV, newReferee, personalDetails, shouldRenderReferences } from "./cv-paper"
import { buildCvMessage, validateStep } from "./cv-validate"

describe("CV personal details", () => {
  const data = { ...EMPTY_CV, idNumber: "9001010000001", maritalStatus: "Single", driverLicense: "Code 8 / B" }

  it("includes South African details when selected", () => {
    expect(personalDetails({ ...data, region: "sa" })).toEqual([
      { label: "ID number", value: "9001010000001" },
      { label: "Marital status", value: "Single" },
      { label: "Driver's licence", value: "Code 8 / B" },
    ])
  })

  it("omits South African details from international CVs after switching region", () => {
    expect(personalDetails({ ...data, region: "intl" })).toEqual([])
  })

  it("omits a references section when none are requested and no referee is named", () => {
    expect(shouldRenderReferences({ refsOnRequest: false, referees: [] })).toBe(false)
    expect(shouldRenderReferences({ refsOnRequest: false, referees: [newReferee(1)] })).toBe(false)
  })

  it("keeps references when requested or when a referee has a name", () => {
    expect(shouldRenderReferences({ refsOnRequest: true, referees: [] })).toBe(true)
    expect(shouldRenderReferences({ refsOnRequest: false, referees: [{ ...newReferee(1), name: "Sam" }] })).toBe(true)
  })

  it("rejects a malformed optional referee email", () => {
    const referee = { ...newReferee(1), name: "Sam Example", phone: "0712345678", email: "not-an-email" }
    expect(validateStep("skills", { ...EMPTY_CV, refsOnRequest: false, referees: [referee] })).toEqual({ "ref-1-email": "Enter a valid email address." })
  })

  it("tells the user to attach a preview photo separately in WhatsApp", () => {
    expect(buildCvMessage({ ...EMPTY_CV, photo: "data:image/png;base64,photo" })).toContain("Shown in the CV preview only — attach it separately in WhatsApp")
  })
})
