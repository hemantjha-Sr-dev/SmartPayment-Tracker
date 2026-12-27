"use client"

import * as React from "react"
import { toast } from "sonner"

import { addPaymentAction } from "@/app/actions/invoices"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { receivedAmount } from "@/lib/data-helpers"
import { formatDate, formatINR } from "@/lib/format"
import { todayISO } from "@/lib/today"
import { PAYMENT_MODES, PAYMENT_MODE_LABELS, type Invoice, type PaymentMode } from "@/lib/types"

export function PaymentHistory({ invoice }: { invoice: Invoice }) {
  if (invoice.payments.length === 0) return null
  return (
    <section className="mx-auto w-full max-w-3xl rounded-xl border bg-card p-4 text-sm print:hidden">
      <h2 className="mb-2 font-medium">Payments</h2>
      <ul className="divide-y">
        {invoice.payments.map((p, i) => (
          <li key={i} className="flex justify-between gap-4 py-1.5">
            <span className="text-muted-foreground">
              {formatDate(p.date)} · {PAYMENT_MODE_LABELS[p.mode]}
            </span>
            <span className="tabular-nums">{formatINR(p.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Mounted only while open, so the fields start from the current balance each time. */
export function PaymentDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const due = invoice.amount - receivedAmount(invoice)
  const [amount, setAmount] = React.useState(String(due))
  const [date, setDate] = React.useState(todayISO())
  const [mode, setMode] = React.useState<PaymentMode>("upi")
  const [pending, startTransition] = React.useTransition()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const res = await addPaymentAction(invoice.id, { amount, date, mode })
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Payment recorded")
      onClose()
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record payment · {formatINR(due)} due</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Amount (₹)
            <Input type="number" min={1} max={due} step={1} required value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Date
            <Input type="date" max={todayISO()} required value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Mode
            <select
              className="h-9 rounded-3xl border border-input bg-input/30 px-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:[&>option]:bg-popover"
              value={mode}
              onChange={(e) => setMode(e.target.value as PaymentMode)}
            >
              {PAYMENT_MODES.map((m) => (
                <option key={m} value={m}>
                  {PAYMENT_MODE_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save payment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
