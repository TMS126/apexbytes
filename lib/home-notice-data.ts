export type OfficialNoticeRecord = {
  id: string
  variant: "info" | "warning"
  icon: "info" | "megaphone" | "buildings"
  category: string
  header: string
  body: string
  sourceLabel?: string
  sourceUrl?: string
  relatedSources?: {
    label: string
    url: string
    date?: string
  }[]
  date?: string
  closingDate?: string
  expiresAt?: string
  isPublished?: boolean
}

// Plain content only: safe to import from server jobs without loading UI components.
export const OFFICIAL_NOTICE_RECORDS: OfficialNoticeRecord[] = [
  {
    id: "nsfas-2027-funding-applications-update-2026-12-10",
    variant: "warning",
    icon: "buildings",
    category: "NSFAS",
    header: "NSFAS 2027 funding outcomes and appeals",
    body: "NSFAS released unsuccessful new 2027 application outcomes in batches on 10 and 21 December. For an appealable Rejected status, check the reason and whether an appeal button appears in myNSFAS. The 15-day appeal period runs from your own status-release date; it has passed for 10 December releases and remains open for 21 December releases as of 27 December. Follow the date shown in your account. If you appealed before the status appeared, NSFAS says you retain the full period. “Application in progress” remains under consideration; reply to document requests by the deadline shown in your account. NSFAS expected continuing-university outcomes to commence from 24 December; on 21 December it said they would be communicated soon. That date has passed, and the 21 December update did not confirm release; check myNSFAS for your result. Its 17 December Board statement set a 10 January 2027 target for provisional decisions to new applicants and advised first-time entrants not to wait for matric results to appeal. Continuing-TVET outcomes were expected in January 2027.",
    date: "NSFAS statements: 10, 17 and 21 Dec 2026",
    sourceLabel: "Official NSFAS 2027 funding applications update",
    sourceUrl: "https://www.nsfas.org.za/content/media-releases/NSFAS%20MEDIA%20STATEMENT%20ON%202027%20FUNDING%20APPLICATIONS%20UPDATE%20.pdf",
    relatedSources: [
      {
        label: "Official NSFAS Board statement",
        date: "17 Dec 2026",
        url: "https://www.nsfas.org.za/content/media-releases/NSFAS%20BOARD%20STATEMENT%20ON%20STUDENT%20FUNDING%20FOR%202027%2017122026%2007h45%20%28short%20version%29.pdf",
      },
      {
        label: "Official NSFAS second-batch update",
        date: "21 Dec 2026",
        url: "https://www.facebook.com/nsfas.org.za/posts/nsfas-2027-funding-applications-update-21-december-2026-the-second-batch-of-reje/1630984279069590/",
      },
    ],
  },
  {
    id: "sars-facial-biometric-verification-2026-12",
    variant: "warning",
    icon: "megaphone",
    category: "SARS",
    header: "SARS facial verification for selected taxpayers",
    body: "This phased process applies to affected profiles needing extra verification after specified digital fraud or possible profile compromise; eFiling authentication is also rolling out in batches. Follow the official eFiling or MobiApp prompt. Verification uses a live facial image and liveness check. SARS allows three attempts; after three unsuccessful attempts, the profile is blocked for five minutes, with five minutes added after each further unsuccessful attempt. After verification, confirm Security Contact Details and banking details if prompted. Without a camera-enabled device or if you need help, use a SARS kiosk or service centre.",
    date: "Effective 7 Dec 2026",
    sourceLabel: "Official SARS facial biometric verification notice",
    sourceUrl: "https://www.sars.gov.za/latest-news/facial-biometric-verification-strengthens-protection-of-taxpayer-profiles/",
  },
  {
    id: "dpsa-circular-44-2026-12-04",
    variant: "info",
    icon: "info",
    category: "DPSA",
    header: "DPSA vacancy circular: closing dates vary by post",
    body: "Circular 44 (issued 4 December) corrects earlier vacancy adverts. For ORBIT TVET College posts ORB20/2026 and ORB22/2026, the requirement is REQV 13 and salary SL10 (R605 742 per annum). Hand-deliver or email applications to recruitment@orbitcollege.co.za; do not post. The extended closing date is 28 December 2026. Check the circular and linked advert for other corrections.",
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
    body: "Naturalised citizens and permanent residents can apply for a Smart ID after online eligibility verification, which includes a selfie and passport scan. If no ID number is found, request one through the online portal; follow Home Affairs instructions if referred. Upload a Permanent Residence Certificate if requested, then apply at a participating bank branch or Home Affairs office. DHA offices offering Smart ID services will operate 08:00–18:00 on 4–15 January 2027 for applications and collections. Home Affairs says first-time Smart ID applications at participating bank branches are planned for 2027. Green ID Book production is planned to cease by 31 March 2027, and recognition as valid ID will end by 31 March 2028.",
    date: "Home Affairs statements: 4 and 9 Dec 2026",
    sourceLabel: "Official gov.za Home Affairs statement, 4 December 2026",
    sourceUrl: "https://www.gov.za/news/media-statements/home-affairs-launches-next-phase-smart-id-card-rollout-naturalised-citizens",
    relatedSources: [
      {
        label: "Official Home Affairs festive-hours follow-up",
        date: "9 Dec 2026",
        url: "https://www.gov.za/news/media-statements/home-affairs-extends-festive-season-operating-hours-major-push-smart-id-card",
      },
    ],
  },
  {
    id: "home-affairs-smart-id-bank-branches-2026-12-02",
    variant: "info",
    icon: "buildings",
    category: "Home Affairs",
    header: "Smart ID replacements available at more bank branches",
    body: "Home Affairs added 906 bank branches to the Smart ID replacement service since March, bringing the total to 1,120 permanent service points. The 217 mobile units are separate. Participating branches require no prior booking or paperwork, and no queues; the digital replacement application is described as taking five minutes. Find a service point at myhomeaffairsonline.dha.gov.za.",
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
    body: "Provisional and non-provisional trust ITR12T returns are due by 22 January 2027. SARS announced AP34 penalty assessments from 4 December for trusts with returns outstanding for tax periods from 2024 onward; penalties may recur monthly until returns are filed, and trustees may request remission where applicable. Trustees remain accountable for tax compliance even when assisted by a tax practitioner (18 September 2026). From 16 October 2026, a resident trust presenting an issued Manual Letter of Compliance (MLOC) to an Authorised Dealer for an international transfer must obtain Tax Compliance Status (TCS) Good Standing. Check eFiling for any notice and file through eFiling.",
    date: "Trusts page updated 2 Dec 2026; guidance dated 18 Sep and 16 Oct 2026",
    closingDate: "22 Jan 2027",
    sourceLabel: "Official SARS Trusts guidance",
    sourceUrl: "https://www.sars.gov.za/businesses-and-employers/trusts/",
  },
  {
    // Retain the official URL for daily monitoring, but do not display guidance from an undated source.
    id: "nsfas-nplus-appeal-propensity-form",
    variant: "warning",
    icon: "buildings",
    category: "NSFAS",
    header: "NSFAS N+ appeals need the applicable institutional form",
    body: "Use the institution-signed form for your category. University criteria include N+1 (N+2 for students with disabilities) and a final-year credit threshold of 50% or less. TVET criteria include two or fewer remaining Report 191 subjects or three or fewer NC(V) subjects, with completion within one 2027 term. NSFAS lists appeal periods of 15 days for FTEN/FTF cases and 30 days for senior or continuing students, from the result. Confirm eligibility on the official Appeals page.",
    date: "Undated official Appeals page; not displayed pending dated confirmation",
    sourceLabel: "Official NSFAS Appeals guidance",
    sourceUrl: "https://www.nsfas.org.za/content/appeals.html",
    isPublished: false,
  },
  {
    id: "sars-practitioner-organisation-2fa-2026-11",
    variant: "warning",
    icon: "megaphone",
    category: "SARS",
    header: "SARS 2FA required for all eFiling profiles",
    body: "Mandatory two-factor authentication is active for all eFiling profile types. Keep Security Contact Details, registered email and mobile number current and accessible; ensure users are linked to the correct portfolio; and complete authentication when signing in.",
    date: "Extended to all profile types 16 Nov 2026",
    sourceLabel: "Official SARS mandatory eFiling 2FA announcement",
    sourceUrl: "https://www.sars.gov.za/latest-news/mandatory-2fa-now-active-for-tax-practitioner-and-organisation-efiling-profiles/",
    relatedSources: [
      {
        label: "Official SARS eFiling user-profile guide",
        date: "Updated 16 Nov 2026",
        url: "https://www.sars.gov.za/wp-content/uploads/Ops/Guides/GEN-ELEC-18-G01-How-to-Register-for-eFiling-and-Manage-Your-User-Profile-External-Guide.pdf",
      },
    ],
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
    body: "SARS's Online Query System for Estates supports new cases and documents, as well as actions such as objections, extension or approval requests, tax-reference reactivation, valuations, creditors' reports, estate-duty returns, notices of motion, and liquidation and distribution accounts. The guide lists accepted representative roles and required documents; check it for your case.",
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
    body: "SASSA says beneficiaries have a legal obligation to disclose changes that may affect grant eligibility, including changes in employment, income, marital status, or other personal or financial circumstances. If someone continues receiving a grant after no longer qualifying without disclosing the change, SASSA may seek to recover amounts unduly paid. This guidance should not discourage anyone who genuinely needs assistance. Use a SASSA office or services portal to disclose changes, update information, or request cancellation if you no longer qualify.",
    date: "Issued 12 Nov 2026",
    sourceLabel: "Official SASSA media statement, 12 November 2026",
    sourceUrl: "https://www.sassa.gov.za/documents/uploads/Media_Statement_SASSA_commends_beneficiaries_who_voluntarily_disclose_changes_in_their_financial_circumstances.pdf",
  },
]
