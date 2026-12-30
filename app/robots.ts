import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/og'],
      disallow: ['/maintenance', '/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    // The Host directive takes a bare hostname, not a full origin.
    host: new URL(SITE_URL).host,
  }
}
