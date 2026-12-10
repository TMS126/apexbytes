import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const RATE_LIMIT_PREFIX = "apexbytes:proxy"
const MAX_REQUESTS_PER_WINDOW = 100
const WINDOW = "1 m"

type ProxyRateLimitResult =
  | { configured: true; allowed: true; remaining: number; reset: number }
  | { configured: true; allowed: false; retryAfterSeconds: number }
  | { configured: false; allowed: true }

declare global {
  var apexbytesProxyRateLimit: Ratelimit | undefined
}

function getRateLimit() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  if (!url || !token) return null

  if (!globalThis.apexbytesProxyRateLimit) {
    globalThis.apexbytesProxyRateLimit = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(MAX_REQUESTS_PER_WINDOW, WINDOW),
      analytics: true,
      prefix: RATE_LIMIT_PREFIX,
    })
  }

  return globalThis.apexbytesProxyRateLimit
}

export async function checkProxyRateLimit(identifier: string): Promise<ProxyRateLimitResult> {
  const rateLimit = getRateLimit()
  if (!rateLimit) return { configured: false, allowed: true }

  try {
    const result = await rateLimit.limit(identifier)
    if (result.success) {
      return { configured: true, allowed: true, remaining: result.remaining, reset: result.reset }
    }

    return {
      configured: true,
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    }
  } catch (error) {
    // Fail closed when durable protection is configured but unavailable.
    console.error("Proxy rate-limit check failed.", error)
    return { configured: true, allowed: false, retryAfterSeconds: 30 }
  }
}
