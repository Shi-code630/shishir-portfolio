import { headers } from "next/headers";

type RateEntry = {
  count: number;
  resetAt: number;
};

export class RateLimiter {
  private readonly store = new Map<string, RateEntry>();

  constructor(
    private readonly maxAttempts: number,
    private readonly windowMs: number,
    private readonly maxEntries = 5000,
  ) {}

  private prune(now: number) {
    if (this.store.size < this.maxEntries) {
      return;
    }

    for (const [key, entry] of this.store) {
      if (entry.resetAt <= now) {
        this.store.delete(key);
      }
    }

    while (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (!oldestKey) {
        break;
      }
      this.store.delete(oldestKey);
    }
  }

  isLimited(key: string): boolean {
    const entry = this.store.get(key);
    if (!entry) {
      return false;
    }

    const now = Date.now();
    if (entry.resetAt <= now) {
      this.store.delete(key);
      return false;
    }

    return entry.count >= this.maxAttempts;
  }

  recordFailure(key: string): void {
    const now = Date.now();
    this.prune(now);

    const existing = this.store.get(key);
    if (!existing || existing.resetAt <= now) {
      this.store.set(key, {
        count: 1,
        resetAt: now + this.windowMs,
      });
      return;
    }

    existing.count += 1;
    this.store.set(key, existing);
  }

  clear(key: string): void {
    this.store.delete(key);
  }
}

export async function getClientIp(): Promise<string> {
  try {
    const headerStore = await headers();
    const forwardedFor = headerStore.get("x-forwarded-for");
    if (forwardedFor) {
      const firstIp = forwardedFor.split(",")[0]?.trim();
      if (firstIp) {
        return firstIp.slice(0, 64);
      }
    }

    const realIp = headerStore.get("x-real-ip")?.trim();
    if (realIp) {
      return realIp.slice(0, 64);
    }
  } catch {
    // headers() is unavailable outside an active request context.
  }

  return "unknown";
}
