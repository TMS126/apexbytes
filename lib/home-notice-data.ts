export type OfficialNoticeRecord = {
  id: string
  variant: "info" | "warning"
  icon: "info" | "megaphone" | "buildings"
  category: string
  header: string
  body: string
  sourceLabel?: string
  sourceUrl?: string
  date?: string
  closingDate?: string
  expiresAt?: string
}

// Plain content only: safe to import from server jobs without loading UI components.
export const OFFICIAL_NOTICE_RECORDS: OfficialNoticeRecord[] = [
  {
    id: "nsfas-2027-funding-applications-update-2026-12-10",
    variant: "warning",
    icon: "buildings",
    category: "NSFAS",
    header: "NSFAS 2027 funding outcomes and appeals",
    body: "For new 2027 applicants marked Rejected as of 10 December, check the reason in myNSFAS. If an appeal button appears, submit the appeal and supporting documents within 15 days of your own status release. Continuing university outcomes are scheduled for 24 December; continuing TVET outcomes are scheduled for January 2027.",
    date: "NSFAS statement: 10 Dec 2026",
    sourceLabel: "Official NSFAS 2027 funding applications update",
    sourceUrl: "https://www.nsfas.org.za/content/media-releases/NSFAS%20MEDIA%20STATEMENT%20ON%202027%20FUNDING%20APPLICATIONS%20UPDATE%20.pdf",
  },
  {
    id: "sars-facial-biometric-verification-2026-12",
    variant: "warning",
    icon: "megaphone",
    category: "SARS",
    header: "SARS facial verification for selected taxpayers",
    body: "SARS may prompt affected eFiling or MobiApp users to complete facial verification after a profile-security risk is flagged. The phased rollout does not apply to all taxpayers. Follow the official prompt and confirm your security contact details; affected users without a camera-enabled device can use a SARS branch kiosk.",
    sourceLabel: "Official SARS facial biometric verification notice",
    sourceUrl: "https://www.sars.gov.za/latest-news/facial-biometric-verification-strengthens-protection-of-taxpayer-profiles/",
  },
  {
    id: "dpsa-circular-44-2026-12-04",
    variant: "info",
    icon: "info",
    category: "DPSA",
    header: "DPSA vacancy circular: closing dates vary by post",
    body: "Circular 44 was issued on 4 December and lists post-specific deadlines, including Agriculture (21 December at 16:00), Civilian Secretariat for Police Service (23 December), and an ORBIT TVET College extension (28 December). The IPID Director: Strategic Management post, Ref. Q9/2026/68, was extended to 21 December. Check the linked advert for each post's deadline.",
    date: "Issued 4 Dec 2026",
    expiresAt: "2026-12-29T00:00:00+02:00",
    sourceLabel: "Official DPSA Public Service Vacancy Circular 44 of 2026",
    sourceUrl: "https://www.dpsa.gov.za/dpsa2g/documents/vacancies/2026/PSV%20CIRCULAR%2044%20of%202026.pdf",
  },
  {
    id: "home-affairs-smart-id-naturalised-permanent-residents-2026-12-04",
    variant: "warning",
    icon: "buildings",
    category: "Home Affairs",
    header: "Smart ID applications open to naturalised citizens and permanent residents",
    body: "From 4 December, naturalised South African citizens and permanent residents can apply for a Smart ID, including first-time applications and reissues. Complete the online eligibility check at myhomeaffairsonline.dha.gov.za first; upload a Permanent Residence Certificate if requested. After confirmation, apply at a participating bank branch or Home Affairs office.",
    date: "From 4 Dec 2026",
    sourceLabel: "Official gov.za Home Affairs statement, 4 December 2026",
    sourceUrl: "https://www.gov.za/news/media-statements/home-affairs-launches-next-phase-smart-id-card-rollout-naturalised-citizens",
  },
  {
    id: "home-affairs-smart-id-bank-branches-2026-12-02",
    variant: "info",
    icon: "buildings",
    category: "Home Affairs",
    header: "Smart ID replacements available at more bank branches",
    body: "Home Affairs added 906 bank branches to the Smart ID replacement service since March, bringing the total to 1,120 permanent service points. The 217 mobile units are separate. Participating branches require no prior booking or paperwork; use the official branch finder to locate a service point.",
    date: "Announced 2 Dec 2026",
    sourceLabel: "Official gov.za Home Affairs statement, 2 December 2026",
    sourceUrl: "https://www.gov.za/news/media-statements/home-affairs-releases-map-illustrating-423-increase-smart-id-card-service-02",
  },
  {
    id: "sars-trust-itr12t-returns-2027-01",
    variant: "info",
    icon: "info",
    category: "SARS",
    header: "Trust ITR12T returns due 22 January 2027",
    body: "Provisional and non-provisional trust ITR12T returns are due by 22 January 2027. SARS directs trustees to file through eFiling.",
    closingDate: "22 Jan 2027",
    sourceLabel: "Official SARS Trusts guidance",
    sourceUrl: "https://www.sars.gov.za/businesses-and-employers/trusts/",
  },
  {
    id: "nsfas-nplus-appeal-propensity-form",
    variant: "warning",
    icon: "buildings",
    category: "NSFAS",
    header: "NSFAS N+ appeals need the applicable institutional form",
    body: "Continuing students submitting an N+ appeal must include the applicable propensity form signed by their institution. University and TVET students use different forms and eligibility rules; check the official Appeals page and follow the appeal period stated for your result.",
    sourceLabel: "Official NSFAS Appeals guidance",
    sourceUrl: "https://www.nsfas.org.za/content/appeals.html",
  },
  {
    id: "sars-practitioner-organisation-2fa-2026-11",
    variant: "warning",
    icon: "megaphone",
    category: "SARS",
    header: "SARS 2FA required for practitioner and organisation profiles",
    body: "Mandatory two-factor authentication is active for Tax Practitioner and Organisation eFiling profiles. Keep the security contact details on those profiles current and ensure users are linked to the correct portfolio.",
    date: "Implemented 16 Nov 2026",
    sourceLabel: "Official SARS mandatory eFiling 2FA announcement",
    sourceUrl: "https://www.sars.gov.za/latest-news/mandatory-2fa-now-active-for-tax-practitioner-and-organisation-efiling-profiles/",
  },
  {
    id: "sars-deferral-payment-methods-2026-11",
    variant: "info",
    icon: "info",
    category: "SARS",
    header: "SARS deferral arrangements: payment options changed",
    body: "When a Deferral of Payment Arrangement is initiated on SARS eFiling or MobiApp, the available payment methods are EFT and eFiling (EFL). Check the official guidance when submitting an arrangement.",
    date: "Announced 16 Nov 2026",
    sourceLabel: "Official SARS deferral-arrangement payment-method announcement",
    sourceUrl: "https://www.sars.gov.za/latest-news/changes-to-payment-methods-for-deferral-of-payment-arrangements/",
  },
  {
    id: "sars-online-estate-queries-2026-11",
    variant: "info",
    icon: "info",
    category: "SARS",
    header: "Submit estate cases through SARS's online query system",
    body: "SARS's Online Query System for Estates supports reporting new estate cases and attaching supporting documents. Its guide lists appointed representative roles such as executor, estate administrator, liquidator, and tax practitioner; check the guide for the requirements that apply to your case.",
    date: "Service page updated 18 Nov 2026",
    sourceLabel: "Official SARS SOQS for Estates page and guide",
    sourceUrl: "https://www.sars.gov.za/individuals/i-need-help-with-my-tax/use-our-digital-channels/submit-an-estate-query/",
  },
  {
    id: "sassa-declare-changes-2026",
    variant: "warning",
    icon: "megaphone",
    category: "SASSA",
    header: "Tell SASSA if your circumstances change",
    body: "Social-grant beneficiaries whose employment, income, marital status, or other personal or financial circumstances have materially changed in a way that may affect eligibility should tell SASSA. Update your information or request cancellation through a SASSA office or the services portal.",
    date: "Issued 12 Nov 2026",
    sourceLabel: "Official SASSA media statement, 12 November 2026",
    sourceUrl: "https://www.sassa.gov.za/documents/uploads/Media_Statement_SASSA_commends_beneficiaries_who_voluntarily_disclose_changes_in_their_financial_circumstances.pdf",
  },
]
