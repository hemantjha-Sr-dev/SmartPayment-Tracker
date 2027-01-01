import "server-only"

import { GoogleGenAI } from "@google/genai"

const MODEL = "gemini-embedding-2"
const DIMENSIONS = 768

async function embed(text: string): Promise<number[]> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set")
  const res = await new GoogleGenAI({ apiKey }).models.embedContent({
    model: MODEL,
    contents: text,
    config: { outputDimensionality: DIMENSIONS },
  })
  const values = res.embeddings?.[0]?.values
  if (values?.length !== DIMENSIONS) throw new Error("Gemini returned no usable embedding")
  return values
}

// This model has no task_type: the task is written into the text instead.
export const embedDocument = (title: string, content: string) => embed(`title: ${title} | text: ${content}`)

export const embedQuery = (question: string) => embed(`task: question answering | query: ${question}`)
