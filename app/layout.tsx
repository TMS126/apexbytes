// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { DM_Sans, Manrope } from 'next/font/google'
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
import { headers } from 'next/headers'
import { QuoteCartBridge } from '@/components/quote-calculator/cart-bridge'
import './globals.css'
import './no-borders.css'
import './pills.css'
import './quote-cta-ring.css'
import './card-link-underline.css'
import './gallery-case.css'
import './chrome-buttons.css'

// The middleware generates a per-request CSP nonce and forwards it to Next.js.
// Request-time rendering is required so inline bootstrap/flight scripts receive that nonce.
export const dynamic = 'force-dynamic'

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', weight: ['400', '500', '600', '700'] })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', weight: ['400', '500', '600', '700', '800'] })

const SITE_TITLE = `${SITE_NAME} | Print, CV & Tech Help in Bothaville`
const SITE_DESCRIPTION = 'Printing, CV writing, graphic design, SASSA/SARS help and computer repair at Sitla Street, Mpumalanga Section, Bothaville. Friendly, fast service.'
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: ['ApexBytesHub','printing Bothaville','CV writing Bothaville','SASSA help Kgotsong','graphic design Bothaville','computer repair Bothaville','Sitla Street Bothaville'],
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
