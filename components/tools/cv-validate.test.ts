import { describe, expect, it } from "vitest"
import { EMPTY_CV } from "./cv-paper"
import { validateStep } from "./cv-validate"

describe("CV reference validation", () => {
  it("requires a referee when references are not marked available on request", () => {
    const errors = validateStep("skills", { ...EMPTY_CV, refsOnRequest: false })
    expect(errors.referees).toBe("Add at least one referee, or select references available on request.")
  })

  it("checks optional referee email formatting", () => {
    const data = {
      ...EMPTY_CV,
      refsOnRequest: false,
      referees: [{ ...EMPTY_CV.referees[0], id: 7, name: "A Referee", phone: "0123456789", email: "not-an-email" }],
    }
    expect(validateStep("skills", data)["ref-7-email"]).toBe("Enter a valid email address.")
  })

  it("rejects malformed optional links and short referee phone numbers", () => {
    const details = validateStep("details", { ...EMPTY_CV, website: "not a link" })
    expect(details.website).toBe("Enter a valid website or LinkedIn link.")

    const skills = validateStep("skills", {
      ...EMPTY_CV,
      refsOnRequest: false,
      referees: [{ ...EMPTY_CV.referees[0], id: 8, name: "A Referee", phone: "1234" }],
    })
    expect(skills["ref-8-phone"]).toBe("Enter a valid phone number.")
  })
})
