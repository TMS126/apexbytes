// app/pricing/page.tsx
import { headers } from 'next/headers'
import PricingPage from '@/components/pricing-page'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: "Services & Pricing in South Africa",
  description: "Check ApexBytesHub pricing for printing, CV services, graphic design, e-services, and PC software support in Bothaville, South Africa.",
  path: "/pricing",
})

export default async function Page() {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return <PricingPage nonce={nonce} />
}
