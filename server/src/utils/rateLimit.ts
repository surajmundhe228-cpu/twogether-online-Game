interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Small in-memory token bucket, keyed per socket and action.
 * Good enough for a single instance. Swap for Redis when scaling out.
 */
export class RateLimiter {
  private buckets = new Map<string, Bucket>();

  hit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= limit) return false;
    bucket.count += 1;
    return true;
  }

  clear(prefix: string) {
    for (const key of this.buckets.keys()) {
      if (key.startsWith(prefix)) this.buckets.delete(key);
    }
  }
}

export const limiter = new RateLimiter();
