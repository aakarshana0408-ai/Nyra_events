import { createHash, randomBytes } from "node:crypto";

type Bucket = { count: number; expires: number };
const globalLimiter = globalThis as unknown as { nyraBuckets?: Map<string, Bucket>; nyraSalt?: string };
const buckets = globalLimiter.nyraBuckets ??= new Map();
const localSalt = globalLimiter.nyraSalt ??= randomBytes(32).toString("hex");
const windowSeconds = 600;

export async function allowEnquiry(ip: string) {
  const key = "nyra:enquiry:" + createHash("sha256").update(`${process.env.RESEND_API_KEY || localSalt}:${ip}`).digest("hex");
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken) {
    // Increment and expiry are atomic, so an interrupted request cannot leave a permanent key.
    const script = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";
    const response = await fetch(redisUrl, { method: "POST", headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" }, body: JSON.stringify(["EVAL", script, "1", key, String(windowSeconds)]), signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!response.ok) throw new Error("Rate limiter unavailable");
    const result = await response.json() as { result?: number; error?: string };
    if (result.error || typeof result.result !== "number") throw new Error("Rate limiter unavailable");
    return result.result <= 5;
  }
  const now = Date.now();
  for (const [storedKey, value] of buckets) if (value.expires <= now) buckets.delete(storedKey);
  const current = buckets.get(key);
  if (!current) {
    if (buckets.size >= 10000) return false;
    buckets.set(key, { count: 1, expires: now + windowSeconds * 1000 });
    return true;
  }
  current.count += 1;
  return current.count <= 5;
}
