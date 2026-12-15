// components/privacy-page.tsx
import { BIZ } from "@/lib/brand"
import { LegalContactCard, LegalPage, LegalSection } from "@/components/legal-page"

const LAST_UPDATED = "August 2026"
const googleAnalyticsEnabled = Boolean(process.env.NEXT_PUBLIC_GA_ID)

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated={LAST_UPDATED}
      intro={
        <>
          This Privacy Policy explains how <strong className="text-foreground dark:text-foreground">{BIZ.name}</strong>{" "}
          (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, uses, stores, and protects your personal
          information. It is written in compliance with the{" "}
          <strong className="text-foreground dark:text-foreground">Protection of Personal Information Act, 2013 (POPIA)</strong>{" "}
          of South Africa.
        </>
      }
    >
          <LegalSection title="1. Who We Are">
            <p>
              <strong className="text-muted-foreground dark:text-muted-foreground">{BIZ.name}</strong> is a local technology and
              print services business based at {BIZ.addressFull}. We provide printing, document services, graphic
              design, e-government assistance, and tech support to individuals and small businesses in the Kgotsong
              and Bothaville area.
            </p>
            <p className="mt-3">
              <strong className="text-muted-foreground dark:text-muted-foreground">Contact for privacy matters:</strong>
              <br />
              Email:{" "}
              <a href={`mailto:${BIZ.email}`} className="text-brand-blue underline underline-offset-2">
                {BIZ.email}
              </a>
              <br />
              Phone: {BIZ.callPhone}
            </p>
          </LegalSection>

          <LegalSection title="2. What Information We Collect">
            <p>We may collect the following personal information when you use our services:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside pl-1">
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Identity information:</strong> Full name, ID
                number, date of birth (required for government services such as SASSA, SARS, PSIRA, NSFAS
                applications).
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Contact information:</strong> Phone number,
                email address, physical address.
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Documents:</strong> CVs, cover letters,
                affidavits, certificates, payslips, or any documents you bring or upload for us to work on.
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Financial information:</strong> Payment and
                order details you choose to share when arranging a service directly with us. We do not collect or
                store card details through this website.
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Device files:</strong> Files you provide on a
                USB drive, phone, or email for printing or design work.
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Usage data:</strong> Anonymous site visit data
                collected by Vercel Analytics (no cookies, no personal identifiers).
                {googleAnalyticsEnabled && " Google Analytics may also collect standard usage data as described below."}
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">WhatsApp widget name:</strong> If you enter
                your name in our WhatsApp chat widget, it is saved in your browser&apos;s local storage for up to
                90 days so we can remember it for your next visit, then automatically expires. This stays on your
                own device — we don&apos;t receive or store it on our servers unless you actually send a WhatsApp
                message.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="3. How We Use Your Information">
            <p>We use your personal information only to:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside pl-1">
              <li>Provide the specific service you requested (printing, CV creation, government application, etc.).</li>
              <li>Submit applications on your behalf to government platforms (SARS, SASSA, etc.) — only with your explicit verbal consent.</li>
              <li>Contact you regarding your order status or to request missing information.</li>
              <li>Comply with legal obligations if required by law.</li>
            </ul>
            <p className="mt-3">
              We do <strong className="text-muted-foreground dark:text-muted-foreground">not</strong> use your information for
              marketing, sell it to third parties, or share it with anyone without your consent.
            </p>
          </LegalSection>

          <LegalSection title="4. Third-Party Services">
            <p>We use the following third-party services that may process your data:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside pl-1">
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Cloudinary (USA):</strong> Files you upload via
                our website (e.g. for design or document services) are stored on Cloudinary&apos;s servers and used
                only for service delivery. They are not shared with third parties.
              </li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Vercel Analytics:</strong> Our website uses
                Vercel&apos;s privacy-first analytics. It does not use cookies and does not collect personal
                identifiers — only anonymous aggregate traffic data.
              </li>
              {googleAnalyticsEnabled && (
                <li>
                  <strong className="text-muted-foreground dark:text-muted-foreground">Google Analytics:</strong> Our website uses
                  Google Analytics to understand how visitors use our site (pages viewed, general location by region,
                  device/browser type, and referral source). Google Analytics may use cookies and is not anonymous in
                  the same way Vercel Analytics is. You can opt out using the{" "}
                  <a
                    href="https://tools.google.com/dlpage/gaoptout"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-blue underline underline-offset-2"
                  >
                    Google Analytics Opt-out Browser Add-on
                  </a>
                  .
                </li>
              )}
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">WhatsApp (Meta):</strong> If you contact us via
                WhatsApp, your message and phone number are handled according to Meta&apos;s privacy policy.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="5. How Long We Keep Your Information">
            <ul className="mt-3 space-y-2 list-disc list-inside pl-1">
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Uploaded files:</strong> Uploaded files are retained for up to 30 days by default to complete your service, then scheduled for deletion. If you&apos;d like a specific file deleted sooner, contact us using the details in Section 10 and we&apos;ll action it directly.</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Physical documents:</strong> Returned to you immediately after service or destroyed on the same day.</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Government application records:</strong> Retained only as long as needed to resolve your application (typically same day to 7 days).</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Contact information:</strong> Not stored in any database unless you have an ongoing order.</li>
            </ul>
          </LegalSection>

          <LegalSection title="6. Your Rights Under POPIA">
            <p>As a data subject under POPIA, you have the right to:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside pl-1">
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Access:</strong> Request a copy of any personal information we hold about you.</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Correction:</strong> Ask us to correct inaccurate information.</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Deletion:</strong> Request that we delete your personal information.</li>
              <li><strong className="text-muted-foreground dark:text-muted-foreground">Objection:</strong> Object to the processing of your personal information.</li>
              <li>
                <strong className="text-muted-foreground dark:text-muted-foreground">Complaint:</strong> Lodge a complaint with the{" "}
                <strong>Information Regulator of South Africa</strong> at{" "}
                <a href="https://inforegulator.org.za" target="_blank" rel="noopener noreferrer" className="text-brand-blue underline underline-offset-2">
                  inforegulator.org.za
                </a>{" "}
                if you believe your rights have been violated.
              </li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, contact us at{" "}
              <a href={`mailto:${BIZ.email}`} className="text-brand-blue underline underline-offset-2">{BIZ.email}</a>{" "}
              or WhatsApp us on {BIZ.whatsappPhone}.
            </p>
          </LegalSection>

          <LegalSection title="7. Security">
            <p>
              We take reasonable precautions to protect your information. Our website uses HTTPS, security headers,
              and rate limiting. Sensitive documents handled in-store are treated with strict confidentiality and are
              not left unattended.
            </p>
            <p className="mt-3">
              No method of transmission over the internet is 100% secure. If you believe your data has been
              compromised, please contact us immediately.
            </p>
          </LegalSection>

          <LegalSection title="8. Children&apos;s Privacy">
            <p>
              We do not knowingly collect personal information from children under the age of 18 without parental
              consent. If a parent or guardian brings a child in for services, we process only the minimum
              information needed.
            </p>
          </LegalSection>

          <LegalSection title="9. Changes to This Policy">
            <p>
              We may update this Privacy Policy from time to time. When we do, we will update the &quot;Last
              updated&quot; date at the top of this page. Continued use of our services after any changes means you
              accept the updated policy.
            </p>
          </LegalSection>

          <LegalSection title="10. Contact Us">
            <p>For any privacy-related questions or requests:</p>
            <LegalContactCard />
          </LegalSection>
    </LegalPage>
  )
}
