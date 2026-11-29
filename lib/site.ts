// lib/site.ts
// The public production origin is intentionally fixed. Preview deployments
// must never advertise their own *.vercel.app host as canonical.

export const SITE_URL = "https://www.apexbytes.co.za"
export const SITE_HOST = "www.apexbytes.co.za"
export const SITE_NAME = "ApexBytesHub"

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString()
}
