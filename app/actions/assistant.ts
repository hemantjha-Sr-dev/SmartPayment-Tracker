"use server"

import { headers } from "next/headers"

import { auth } from "@/auth"
import { db } from "@/lib/db"
import { isGuestEmail } from "@/lib/guest-data"
import { answerFromChunks } from "@/lib/rag/answer"
import { DAILY_QUESTIONS, QUESTION_MAX } from "@/lib/rag/limits"
import { searchChunks } from "@/lib/rag/search"
import { allowAttempt, attemptsLeft, clientIp } from "@/lib/rate-limit"

const DAY_MINUTES = 24 * 60
// All accounts together, so new guest accounts can't use up the free Gemini quota.
const DAILY_TOTAL = 200

// Guests share one account, so their questions are counted per visitor instead.
const userKey = async (user: { id: string; email?: string | null }) =>
  isGuestEmail(user.email) ? `assistant:guest:${clientIp(await headers())}` : `assistant:user:${user.id}`

export type Source = { title: string; source: string; page: number | null }

export async function askAssistantAction(
  question: string
): Promise<{ ok: true; answer: string; sources: Source[] } | { ok: false; error: string }> {
  const user = (await auth())?.user
  if (!user?.id) return { ok: false, error: "You're signed out. Please log in again." }
  const text = typeof question === "string" ? question.trim() : ""
  if (!text) return { ok: false, error: "Type a question first." }
  if (text.length > QUESTION_MAX) return { ok: false, error: `Keep the question under ${QUESTION_MAX} characters.` }

  try {
    // Nothing to search yet: say so without spending the user's limit or a Gemini call.
    if ((await db.documentChunk.count()) === 0)
      return { ok: false, error: "No GST documents have been added yet, so I can't answer." }
    if (!(await allowAttempt(await userKey({ ...user, id: user.id }), DAILY_QUESTIONS, DAY_MINUTES)))
      return { ok: false, error: `You've used today's ${DAILY_QUESTIONS} questions. Try again tomorrow.` }
    if (!(await allowAttempt("assistant:all", DAILY_TOTAL, DAY_MINUTES)))
      return { ok: false, error: "The assistant is busy today. Please try again tomorrow." }

    const chunks = await searchChunks(text)
    const { answer, used } = await answerFromChunks(text, chunks)
    const sources = new Map(
      used.map(({ title, source, page }) => [`${source}:${page}`, { title, source, page }])
    )
    return { ok: true, answer, sources: [...sources.values()] }
  } catch (e) {
    console.error("[assistant] question failed:", e)
    return { ok: false, error: "Couldn't get an answer. Please try again." }
  }
}

/** The signed-in user's remaining questions; null if it can't be read. */
export async function questionsLeftAction(): Promise<number | null> {
  const user = (await auth())?.user
  if (!user?.id) return null
  try {
    return await attemptsLeft(await userKey({ ...user, id: user.id }), DAILY_QUESTIONS)
  } catch (e) {
    console.error("[assistant] limit lookup failed:", e)
    return null
  }
}
