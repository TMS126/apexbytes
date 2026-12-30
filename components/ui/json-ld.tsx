// components/ui/json-ld.tsx
import { BIZ } from '@/lib/brand'
import { SITE_NAME, SITE_URL } from '@/lib/site'

export function LocalBusinessJsonLd({ nonce }: { nonce?: string }) {
  const businessId = `${SITE_URL}/#localbusiness`
  const organizationId = `${SITE_URL}/#organization`
  const websiteId = `${SITE_URL}/#website`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['LocalBusiness', 'ProfessionalService'],
        '@id': businessId,
        name: BIZ.name,
        alternateName: ['ApexBytes Hub', 'ApexBytes', 'ABH'],
        description:
          'ApexBytesHub (ABH), founded by Theji, is based in Bothaville, South Africa. It provides local in-person services and nationwide remote CV and job-application help, plus PC software support where work can be handled online.',
        image: `${SITE_URL}/logo.png`,
        logo: `${SITE_URL}/logo.png`,
        url: SITE_URL,
        telephone: BIZ.callPhoneE164,
        email: BIZ.email,
        priceRange: 'R15–R800',
        currenciesAccepted: 'ZAR',
        paymentAccepted: 'Cash, EFT',
        parentOrganization: { '@id': organizationId },
        address: {
          '@type': 'PostalAddress',
          streetAddress: BIZ.streetAddress,
          addressLocality: 'Bothaville',
          addressRegion: 'Free State',
          postalCode: '9660',
          addressCountry: 'ZA',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: BIZ.lat,
          longitude: BIZ.lng,
        },
        hasMap: BIZ.mapCoordinatesUrl,
        areaServed: [
          { '@type': 'Place', name: BIZ.serviceArea },
          { '@type': 'Place', name: 'Kgotsong' },
          { '@type': 'Place', name: 'Mpumalanga Section' },
          { '@type': 'Place', name: 'Bothaville' },
          { '@type': 'AdministrativeArea', name: 'Nala Local Municipality' },
          { '@type': 'AdministrativeArea', name: 'Lejweleputswa District Municipality' },
          { '@type': 'AdministrativeArea', name: 'Free State' },
          { '@type': 'Country', name: 'South Africa' },
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '07:00',
            closes: '20:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '17:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday'],
            opens: '09:00',
            closes: '12:00',
          },
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: BIZ.callPhoneE164,
          email: BIZ.email,
          areaServed: 'ZA',
          availableLanguage: ['en', 'af', 'st'],
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '5',
          reviewCount: '4',
          bestRating: '5',
          worstRating: '1',
        },
        sameAs: [BIZ.facebookUrl, BIZ.instagramUrl, BIZ.mapsUrl],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'ApexBytesHub Services',
          itemListElement: [
            {
              '@type': 'OfferCatalog',
              name: 'Print Hub',
              itemListElement: [
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Printing & Photocopying' } },
              ],
            },
            {
              '@type': 'OfferCatalog',
              name: 'Design Hub',
              itemListElement: [
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Graphic & Logo Design' } },
              ],
            },
            {
              '@type': 'OfferCatalog',
              name: 'Document Hub',
              itemListElement: [
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Scanning, Typing, Laminating & Binding' } },
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'CV Writing and Job-Application Assistance' } },
              ],
            },
            {
              '@type': 'OfferCatalog',
              name: 'E-Service Hub',
              itemListElement: [
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'SASSA, Government Job, NSFAS and Bursary Applications' } },
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'SARS eFiling Assistance' } },
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Online Application Assistance' } },
              ],
            },
            {
              '@type': 'OfferCatalog',
              name: 'Tech Hub',
              itemListElement: [
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'PC Software Installation and Troubleshooting' } },
                { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Computer and Laptop Support' } },
              ],
            },
          ],
        },
      },
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: SITE_NAME,
        alternateName: ['ApexBytes', 'ABH'],
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        image: `${SITE_URL}/logo.png`,
        description: 'ApexBytesHub (ABH), founded by Theji, is based in Bothaville and serves customers nationwide with remote CV and job-application help and PC software support where work can be handled online.',
        founder: { '@type': 'Person', name: BIZ.founder.split(' ')[0] },
        sameAs: [BIZ.facebookUrl, BIZ.instagramUrl, BIZ.mapsUrl],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: BIZ.callPhoneE164,
          email: BIZ.email,
          areaServed: 'ZA',
          availableLanguage: ['en', 'af', 'st'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: 'en-ZA',
        publisher: { '@id': organizationId },
      },
    ],
  }

  return (
    <script
      id="local-business-jsonld"
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
