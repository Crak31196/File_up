import type { IncomingMessage, ServerResponse } from "node:http";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}, 60_000);

/**
 * Fixed-window rate limiter.
 * Returns true if the request should be allowed, false if rate-limited.
 * When false, writes a 429 response and the caller should return immediately.
 */
export function checkRateLimit(
  request: IncomingMessage,
  response: ServerResponse,
  opts: { windowMs?: number; max?: number; keyPrefix?: string } = {}
): boolean {
  const { windowMs = 60_000, max = 30, keyPrefix = "rl" } = opts;
  const userId = (request as any).userId as string | undefined;
  const key = `${keyPrefix}:${userId || "anon"}`;

  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  entry.count += 1;

  if (entry.count > max) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    response.writeHead(429, {
      "Content-Type": "application/json",
      "Retry-After": String(retryAfter),
    });
    response.end(
      JSON.stringify({
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests. Please try again later.",
        },
      })
    );
    return false;
  }

  return true;
}
