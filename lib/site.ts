// lib/site.ts
// SEO absolute URLs always use the real public production host. A Preview
// hostname must never leak into canonicals, the sitemap, robots, JSON-LD, or OG.
export const SITE_URL = "https://www.apexbytes.co.za"
export const SITE_HOST = new URL(SITE_URL).host
export const SITE_NAME = "ApexBytesHub"

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString()
}
