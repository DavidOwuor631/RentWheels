// In-memory sliding-window rate limiter for API route protection.
// Note: In multi-instance serverless deployments, swap the backing Map for Redis/Upstash.

interface RateLimitEntry {
    timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
    rateLimitStore?: Map<string, RateLimitEntry>;
};

const store = globalForRateLimit.rateLimitStore ?? new Map<string, RateLimitEntry>();
if (!globalForRateLimit.rateLimitStore) {
    globalForRateLimit.rateLimitStore = store;
}

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    retryAfterSeconds: number;
}

export function checkRateLimit(
    key: string,
    limit: number,
    windowMs: number
): RateLimitResult {
    const now = Date.now();
    const windowStart = now - windowMs;

    // Periodic cleanup to avoid unbounded memory growth
    if (store.size > 2000) {
        for (const [k, v] of store.entries()) {
            const recent = v.timestamps.filter((t) => t > windowStart);
            if (recent.length === 0) {
                store.delete(k);
            } else {
                v.timestamps = recent;
            }
        }
    }

    const entry = store.get(key) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

    if (entry.timestamps.length >= limit) {
        const oldestInWindow = entry.timestamps[0] ?? now;
        const retryAfterMs = Math.max(1000, oldestInWindow + windowMs - now);
        store.set(key, entry);
        return {
            allowed: false,
            remaining: 0,
            retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
    }

    entry.timestamps.push(now);
    store.set(key, entry);

    return {
        allowed: true,
        remaining: Math.max(0, limit - entry.timestamps.length),
        retryAfterSeconds: 0,
    };
}

export function getClientIdentifier(req: Request, userId?: string | null): string {
    if (userId) {
        return `user:${userId}`;
    }

    const forwardedFor = req.headers.get("x-forwarded-for");
    if (forwardedFor) {
        const firstIp = forwardedFor.split(",")[0]?.trim();
        if (firstIp) return `ip:${firstIp}`;
    }

    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return `ip:${realIp}`;

    return "ip:unknown";
}
