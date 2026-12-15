// lib/site.ts
// Use the configured public origin when supplied, with the production domain
// as the safe fallback. This keeps robots, sitemap, JSON-LD and OG URLs in
// sync across explicitly configured environments.

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.apexbytes.co.za"
export const SITE_URL = configuredSiteUrl.replace(/\/+$/, "")
export const SITE_HOST = new URL(SITE_URL).host
export const SITE_NAME = "ApexBytesHub"

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString()
}
