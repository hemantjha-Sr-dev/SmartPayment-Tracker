import { db } from "@/lib/db"

/** Counts one attempt for `key`; false once there were more than `max` in the window. Stored in the database so all server instances share it. */
export async function allowAttempt(key: string, max: number, windowMinutes: number) {
  const now = new Date()
  const resetAt = new Date(now.getTime() + windowMinutes * 60_000)
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`
  return row.count <= max
}

/** Caller's address as set by the hosting proxy (Vercel overwrites these headers). */
export const clientIp = (h: Headers) =>
  h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"
