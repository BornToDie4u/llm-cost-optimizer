export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtSeconds: number;
}

export interface RateLimiterOptions {
  namespace: string;
  limit: number;
  windowSeconds: number;
}

const memoryBuckets = new Map<string, { count: number; resetAtMs: number }>();

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

async function checkUpstashRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(windowSeconds), "NX"],
        ["TTL", key],
      ]),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data[0]?.result ?? 1);
    const ttl = Math.max(1, Number(data[2]?.result ?? windowSeconds));

    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetAtSeconds: Math.floor(Date.now() / 1000) + ttl,
    };
  } catch {
    return null;
  }
}

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const existing = memoryBuckets.get(key);

  if (!existing || existing.resetAtMs <= now) {
    const resetAtMs = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAtMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAtSeconds: Math.floor(resetAtMs / 1000),
    };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
    resetAtSeconds: Math.floor(existing.resetAtMs / 1000),
  };
}

export async function checkRateLimit(
  ip: string,
  options: RateLimiterOptions
): Promise<RateLimitResult> {
  const key = `rl:${options.namespace}:${ip}`;
  const upstashResult = await checkUpstashRateLimit(
    key,
    options.limit,
    options.windowSeconds
  );
  if (upstashResult) return upstashResult;

  return checkMemoryRateLimit(key, options.limit, options.windowSeconds);
}

export function resetMemoryRateLimitsForTests(): void {
  memoryBuckets.clear();
}
