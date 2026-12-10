// proxy.ts
import { NextRequest, NextResponse } from "next/server"
import { SITE_URL } from "@/lib/site"
import { checkProxyRateLimit } from "@/lib/proxy-rate-limit"

// This broad, in-memory guard is intentionally only a lightweight backstop.
// The upload route has its own durable Redis-backed rate limit.
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000
const MAX_REQUESTS = 100

export function createContentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://va.vercel-scripts.com https://www.googletagmanager.com https://challenges.cloudflare.com`,
    `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data: https://*.whatsapp.net https://res.cloudinary.com https://*.basemaps.cartocdn.com https://*.tile.openstreetmap.org https://server.arcgisonline.com",
    "font-src 'self'",
    "connect-src 'self' https://va.vercel-scripts.com https://api.cloudinary.com https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://challenges.cloudflare.com https://api.vercel.com",
    "frame-src 'self' https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://wa.me",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ")
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase()
  const isVercelHost = host.endsWith(".vercel.app")
  const isMaintenancePath = pathname === "/maintenance" || pathname === "/maintenance/"
  const isOperationalPath = pathname.startsWith("/api/") || pathname.startsWith("/admin/")
  const isMaintenanceMode = process.env.MAINTENANCE_MODE === "true"
  const forwardedHeaders = new Headers(request.headers)
  forwardedHeaders.set("x-pathname", pathname)

  if (isMaintenancePath) {
    return NextResponse.next({ request: { headers: forwardedHeaders } })
  }

  if (isMaintenanceMode && !isOperationalPath) {
    return NextResponse.rewrite(new URL("/maintenance", request.url))
  }

  const ip = request.headers.get("x-vercel-forwarded-for") ?? "unknown-client"
  const durableLimit = await checkProxyRateLimit(ip)
  if (durableLimit.configured && !durableLimit.allowed) {
    return new NextResponse("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": String(durableLimit.retryAfterSeconds) },
    })
  }

  // Development and unconfigured preview fallback. Production deployments
  // with Upstash configured use the durable branch above instead.
  const now = Date.now()
  if (!durableLimit.configured) {
    if (rateLimitMap.size > 5000) {
      for (const [key, value] of rateLimitMap) {
        if (now - value.lastReset > RATE_LIMIT_WINDOW) rateLimitMap.delete(key)
      }
    }
    const limitInfo = rateLimitMap.get(ip) ?? { count: 0, lastReset: now }

    if (now - limitInfo.lastReset > RATE_LIMIT_WINDOW) {
      limitInfo.count = 1
      limitInfo.lastReset = now
    } else {
      limitInfo.count += 1
    }

    rateLimitMap.set(ip, limitInfo)
    if (limitInfo.count > MAX_REQUESTS) {
      return new NextResponse("Too Many Requests", { status: 429 })
    }
  }

  const nonce = btoa(crypto.randomUUID())
  const contentSecurityPolicy = createContentSecurityPolicy(nonce)
  const requestHeaders = forwardedHeaders
  requestHeaders.set("x-nonce", nonce)
  // Next.js reads the forwarded request CSP to attach the nonce to its own
  // script and style output; the identical policy is sent to the browser.
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set("Content-Security-Policy", contentSecurityPolicy)
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()")
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload")
  // The production domain is the only indexable host. Preview and legacy
  // *.vercel.app aliases must not compete with it in search results.
  if (isVercelHost) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow")
    response.headers.set("Link", `<${SITE_URL}${pathname}>; rel="canonical"`)
  }
  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?|ttf|otf)$).*)"],
}
