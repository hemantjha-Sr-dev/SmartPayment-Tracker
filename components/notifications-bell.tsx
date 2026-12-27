"use client"

import * as React from "react"
import Link from "next/link"
import { BellIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { openAmount } from "@/lib/data-helpers"
import { formatINR } from "@/lib/format"
import { useData } from "@/components/data-provider"
import { useUser } from "@/components/user-provider"
import { cn } from "@/lib/utils"

// What this browser has read or cleared, per user. Every bell on the page listens for changes.
type Seen = { read: string[]; cleared: string[] }
const CHANGED = "notifications-changed"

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

function parse(raw: string): Seen {
  try {
    const v = JSON.parse(raw)
    return { read: v.read ?? [], cleared: v.cleared ?? [] }
  } catch {
    return { read: [], cleared: [] }
  }
}

/** Bell with the number of unread overdue invoices, and a list that can be marked read or cleared. */
export function NotificationsBell({ className }: { className?: string }) {
  const { getClientName, getOverdueInvoices } = useData()
  const storageKey = `notifications:${useUser().id}`
  // null while rendering on the server, so no wrong number flashes before the browser's state is known.
  const raw = React.useSyncExternalStore(subscribe, () => load(storageKey), () => null)
  const seen = parse(raw ?? "")

  // A new due date counts as a new notification.
  const all = getOverdueInvoices().map((inv) => ({ ...inv, noticeId: `${inv.id}:${inv.dueDate}` }))
  const list = raw === null ? [] : all.filter((i) => !seen.cleared.includes(i.noticeId))
  const unread = list.filter((i) => !seen.read.includes(i.noticeId))

  function save(next: Seen) {
    // Only keep entries that are still overdue, so this never grows without limit.
    const current = new Set(all.map((i) => i.noticeId))
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          read: [...new Set(next.read)].filter((id) => current.has(id)),
          cleared: [...new Set(next.cleared)].filter((id) => current.has(id)),
        })
      )
    } catch {
      return
    }
    window.dispatchEvent(new Event(CHANGED))
  }
  const markRead = (ids: string[]) => save({ ...seen, read: [...seen.read, ...ids] })
  const clearAll = () => save({ ...seen, cleared: [...seen.cleared, ...list.map((i) => i.noticeId)] })

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn("relative", className)}
            aria-label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}
          />
        }
      >
        <BellIcon />
        {unread.length > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-destructive-foreground tabular-nums ring-2 ring-background"
          >
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 border-b px-4 py-2">
          <span className="text-sm font-medium">Overdue invoices</span>
          {list.length > 0 && (
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" disabled={!unread.length} onClick={() => markRead(unread.map((i) => i.noticeId))}>
                Mark all read
              </Button>
              <Button variant="ghost" size="sm" onClick={clearAll}>
                Clear
              </Button>
            </div>
          )}
        </div>
        {list.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            You&apos;re all caught up.
          </p>
        ) : (
          <ul className="max-h-80 divide-y overflow-y-auto">
            {list.map((inv) => {
              const isUnread = !seen.read.includes(inv.noticeId)
              return (
                <li key={inv.noticeId}>
                  <Link
                    href={`/dashboard/invoices/${inv.id}`}
                    onClick={() => markRead([inv.noticeId])}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted",
                      !isUnread && "opacity-60"
                    )}
                  >
                    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", isUnread && "bg-destructive")} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {getClientName(inv.clientId)}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {inv.id} · {inv.daysLate}{" "}
                        {inv.daysLate === 1 ? "day" : "days"} late
                      </span>
                    </span>
                    <span className="font-medium text-destructive tabular-nums">
                      {formatINR(openAmount(inv))}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
