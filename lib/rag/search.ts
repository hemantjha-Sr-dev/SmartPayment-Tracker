import "server-only"

import { db } from "@/lib/db"
import { embedQuery } from "@/lib/rag/embed"

export type ChunkMatch = {
  id: string
  content: string
  title: string
  source: string
  page: number | null
  distance: number // cosine distance: smaller is closer
}

/** The five chunks closest to the question. The caller must check the user is signed in. */
export async function searchChunks(question: string): Promise<ChunkMatch[]> {
  const vector = JSON.stringify(await embedQuery(question))
  // Tagged template: Prisma sends the value as a bound parameter, never as part of the SQL.
  return db.$queryRaw<ChunkMatch[]>`
    SELECT "id", "content", "title", "source", "page", "embedding" <=> ${vector}::vector AS "distance"
    FROM "DocumentChunk"
    ORDER BY "embedding" <=> ${vector}::vector
    LIMIT 5
  `
}
