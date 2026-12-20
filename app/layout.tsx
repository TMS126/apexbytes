// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { DM_Sans } from 'next/font/google'
import Script from 'next/script'
import { ThemeProvider } from '@/components/theme-provider'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { InstanceGuardProvider } from '@/hooks/use-instance-guard'
import { BIZ, HEX } from '@/lib/brand'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { LocalBusinessJsonLd } from '@/components/ui/json-ld'
import { FloatingSearchWidget } from '@/components/floating-search-widget'
import { MaintenanceBanner } from '@/components/maintenance-banner'
import { SiteScrollDownCue } from '@/components/site-scroll-down-cue'
import { isChristmasHatSeason } from '@/lib/season'
import { headers } from 'next/headers'
import { QuoteCartBridge } from '@/components/quote-calculator/cart-bridge'
import { LeadIntentTracker } from '@/components/lead-intent-tracker'
import './globals.css'
import './christmas-hat.css'
import './no-borders.css'
import './pills.css'
import './quote-cta-ring.css'
import './card-link-underline.css'
import './gallery-case.css'
import './chrome-buttons.css'
import './hero-cta-rest.css'
import './typography-unified.css'
// Single source of truth for borders, rings and focus. Must stay last.
import './flat-ui.css'
// Typography scale must load after route-specific component CSS.
import './typography-consistency.css'

// The middleware generates a per-request CSP nonce and forwards it to Next.js.
// Request-time rendering is required so inline bootstrap/flight scripts receive that nonce.
export const dynamic = 'force-dynamic'

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', weight: ['400', '500', '600', '700', '800'] })

const SITE_TITLE = `${SITE_NAME} | Print, CV & Tech Services in South Africa`
const SITE_DESCRIPTION = 'ApexBytesHub (ABH) by Theji is based in Kgotsong, Bothaville, serving local walk-ins and customers across South Africa where services can be handled remotely. Print, design, CV/job applications, e-services and PC software support.'
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: ['ApexBytes', 'ApexBytesHub', 'ABH', 'Theji', 'Print South Africa', 'Graphic Design South Africa', 'Job Apps: CV and Job Application Help South Africa', 'PC Software Installation and Troubleshooting South Africa'],
  authors: [{ name: BIZ.name, url: SITE_URL }],
  creator: BIZ.name,
  publisher: BIZ.name,
  category: 'Local services',
  applicationName: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  alternates: { canonical: SITE_URL },
  verification: {
    ...(GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : {}),
    ...(BING_VERIFICATION ? { other: { 'msvalidate.01': BING_VERIFICATION } } : {}),
  },

  openGraph: {
    type: 'website', locale: 'en_ZA', url: SITE_URL, siteName: BIZ.name,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: '/api/og', width: 1200, height: 630, alt: BIZ.name }],
  },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESCRIPTION, images: ['/api/og'] },

  icons: {
    icon: [
      { url: '/favicon-light-32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
      { url: '/favicon-light-16.png', sizes: '16x16', type: 'image/png', media: '(prefers-color-scheme: light)' },
      { url: '/favicon-dark-32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      { url: '/favicon-dark-16.png', sizes: '16x16', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      { url: '/favicon-1.ico', type: 'image/ico' },
    ],
    apple: [{ url: '/apple-icon.png', type: 'image/png' }],
    shortcut: [{ url: '/logo.png', type: 'image/png' }],
  },
}

export function generateMetadata(): Metadata {
  if (!isChristmasHatSeason()) return baseMetadata

  return {
    ...baseMetadata,
    icons: {
      icon: [
        { url: '/favicon-light-32-christmas.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
        { url: '/favicon-light-16-christmas.png', sizes: '16x16', type: 'image/png', media: '(prefers-color-scheme: light)' },
        { url: '/favicon-dark-32-christmas.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
        { url: '/favicon-dark-16-christmas.png', sizes: '16x16', type: 'image/png', media: '(prefers-color-scheme: dark)' },
        { url: '/favicon-1-christmas.ico', type: 'image/x-icon' },
      ],
      apple: [{ url: '/apple-icon-christmas.png', type: 'image/png' }],
      shortcut: [{ url: '/favicon-1-christmas.ico', type: 'image/x-icon' }],
    },
  }
}

// themeColor is a <meta> tag: it needs real hex values, not var(--x) strings.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: HEX.light.page },
    { media: '(prefers-color-scheme: dark)', color: HEX.dark.page },
  ],
  width: 'device-width', initialScale: 1,
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers()
  const nonce = requestHeaders.get('x-nonce') ?? undefined
  const isMaintenanceRoute = requestHeaders.get('x-pathname') === '/maintenance'
  const isProd = process.env.NODE_ENV === 'production'
  const christmasHat = isChristmasHatSeason()

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-christmas={christmasHat ? 'true' : undefined}
      className={dmSans.variable}
    >
      <body className="font-sans antialiased min-h-screen bg-background text-foreground transition-colors duration-300 text-base leading-relaxed">
        {!isMaintenanceRoute && <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-background focus:text-brand-blue focus:font-medium focus:rounded-lg focus:shadow-lg focus:outline-none">
          Skip to main content
        </a>}

        {isMaintenanceRoute ? (
          <ThemeProvider nonce={nonce} attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange={false}>
            <div id="site-shell">{children}</div>
          </ThemeProvider>
        ) : (
          <>
            <MaintenanceBanner />
            <LocalBusinessJsonLd nonce={nonce ?? ""} />
            <ThemeProvider nonce={nonce} attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange={false}>
              <InstanceGuardProvider><div id="site-shell">{children}</div></InstanceGuardProvider>
              <LeadIntentTracker />
              <SiteScrollDownCue />
              <div className="abh-floating-search pointer-events-none fixed right-3 z-[9992] md:right-5" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 14rem)" }}>
                <FloatingSearchWidget />
              </div>
              <QuoteCartBridge />
              {/* WhatsApp FAB intentionally disabled until we bring it back. */}
            </ThemeProvider>
          </>
        )}

        {!isMaintenanceRoute && isProd && GA_MEASUREMENT_ID && (
          <>
            <Analytics />
            <SpeedInsights />
            <Script nonce={nonce} src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
            <Script nonce={nonce} id="ga4-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}</Script>
          </>
        )}
      </body>
    </html>
  )
}
