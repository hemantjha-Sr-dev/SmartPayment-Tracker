"use client"

import * as React from "react"
import { Loader2Icon, SendIcon, SparklesIcon } from "lucide-react"

import { askAssistantAction, questionsLeftAction, type Source } from "@/app/actions/assistant"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Textarea } from "@/components/ui/textarea"
import { useUser } from "@/components/user-provider"
import { DAILY_QUESTIONS, QUESTION_MAX } from "@/lib/rag/limits"

type Message = { role: "you" | "assistant"; text: string; sources?: Source[]; error?: boolean }

// Each of these is answered by the loaded documents; check them again when the documents change.
const EXAMPLES = [
  "What is the GST rate on software services?",
  "What is the GST rate on individual health insurance?",
  "Do software exports attract GST?",
]

// The chat is kept in this browser, per user, so a refresh doesn't lose it.
const CHANGED = "assistant-chat-changed"
const KEEP = 30

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange)
  window.addEventListener("storage", onChange) // other tabs
  return () => {
    window.removeEventListener(CHANGED, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function load(key: string) {
  try {
    return localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

function parse(raw: string): Message[] {
  try {
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function save(key: string, messages: Message[]) {
  try {
    localStorage.setItem(key, JSON.stringify(messages.slice(-KEEP)))
  } catch (e) {
    console.error("[assistant] couldn't save the chat:", e)
  }
  window.dispatchEvent(new Event(CHANGED))
}

export function AssistantChat({ initialLeft }: { initialLeft: number | null }) {
  const [left, setLeft] = React.useState(initialLeft)
  const storageKey = `assistant-chat:${useUser().id}`
  // null while rendering on the server, so the empty state doesn't flash before the saved chat loads.
  const raw = React.useSyncExternalStore(subscribe, () => load(storageKey), () => null)
  const messages = parse(raw ?? "")
  const add = (m: Message) => save(storageKey, [...parse(load(storageKey)), m])
  const [question, setQuestion] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const end = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "end" })
  }, [messages, pending])

  async function ask(text: string) {
    const q = text.trim()
    if (!q || pending || left === 0) return
    add({ role: "you", text: q })
    setQuestion("")
    setPending(true)
    let reply: Message
    try {
      const res = await askAssistantAction(q)
      reply = res.ok
        ? { role: "assistant", text: res.answer, sources: res.sources }
        : { role: "assistant", text: res.error, error: true }
    } catch {
      reply = { role: "assistant", text: "Couldn't reach the server. Check your connection.", error: true }
    }
    add(reply)
    setPending(false)
    // Read it back rather than counting here: other tabs and failed attempts count too.
    questionsLeftAction().then(setLeft, () => {})
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      {messages.length > 0 && (
        <Button variant="ghost" size="sm" className="self-end" disabled={pending} onClick={() => save(storageKey, [])}>
          Clear chat
        </Button>
      )}
      {raw === null ? (
        <div className="flex-1" />
      ) : messages.length === 0 ? (
        <Empty className="flex-1 border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SparklesIcon />
            </EmptyMedia>
            <EmptyTitle>Ask about GST</EmptyTitle>
            <EmptyDescription>Answers come from GST documents, with the source shown.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {EXAMPLES.map((e) => (
              <Button key={e} variant="outline" className="h-auto min-h-9 py-2 whitespace-normal" disabled={left === 0} onClick={() => ask(e)}>
                {e}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      ) : (
        <ol aria-live="polite" className="flex flex-1 flex-col gap-3">
          {messages.map((m, i) => (
            <li
              key={i}
              className={
                m.role === "you"
                  ? "max-w-[85%] self-end rounded-2xl bg-primary-soft px-4 py-2.5 text-sm whitespace-pre-wrap"
                  : "max-w-[85%] self-start rounded-2xl border bg-card px-4 py-2.5 text-sm whitespace-pre-wrap"
              }
            >
              <span className="sr-only">{m.role === "you" ? "You: " : "Assistant: "}</span>
              <span className={m.error ? "text-destructive" : undefined}>{m.text}</span>
              {!!m.sources?.length && (
                <div className="mt-2 border-t pt-2 text-xs text-muted-foreground">
                  <p className="font-medium">{m.sources.length === 1 ? "Source" : "Sources"}</p>
                  <ul>
                    {m.sources.map((s) => (
                      <li key={`${s.source}:${s.page}`}>
                        <a
                          href={s.page ? `${s.source}#page=${s.page}` : s.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-primary"
                        >
                          {s.title}
                          {s.page ? `, page ${s.page}` : ""}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
          {pending && (
            <li className="flex items-center gap-2 self-start text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" /> Looking through the documents…
            </li>
          )}
        </ol>
      )}
      <div ref={end} />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
        className="sticky bottom-(--bottom-nav-height) bg-background py-2 md:bottom-0"
      >
        <div className="flex items-end gap-2">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                ask(question)
              }
            }}
            maxLength={QUESTION_MAX}
            disabled={left === 0}
            rows={1}
            placeholder="Type your GST question…"
            aria-label="Your question"
            className="max-h-40 min-h-11 bg-card"
          />
          <Button type="submit" size="icon" aria-label="Send" className="size-11" disabled={pending || left === 0 || !question.trim()}>
            <SendIcon />
          </Button>
        </div>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          <span className={left === 0 ? "text-destructive" : "font-medium text-foreground"}>
            {left === null
              ? `${DAILY_QUESTIONS} questions a day`
              : left === 0
                ? "No questions left. Try again in 24 hours"
                : `${left} of ${DAILY_QUESTIONS} questions left`}
          </span>
          . Answers can be wrong, so confirm with your CA.
        </p>
      </form>
    </div>
  )
}
