// In-memory fixed-window rate limiter. Sufficient for a single-instance
// deployment at this scale (82 voters).

type Entry = { count: number; resetAt: number };

const buckets = new Map<string, Entry>();

// Defaults suit the admin login endpoint: 5 attempts / 15 minutes.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function checkRateLimit(
  key: string,
  { max = MAX_ATTEMPTS, windowMs = WINDOW_MS } = {}
): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();

  // Opportunistic cleanup of expired buckets
  if (buckets.size > 1000) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }

  const entry = buckets.get(key);
  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  entry.count += 1;
  if (entry.count > max) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
