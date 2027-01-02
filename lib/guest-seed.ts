import { randomUUID } from "node:crypto"

import { db } from "@/lib/db"
import { GUEST_BUSINESS, GUEST_CLIENTS, GUEST_EMAIL, guestInvoices } from "@/lib/guest-data"
import { calculateInvoice, paiseToRupees } from "@/lib/invoice-calc"
import { takeSnapshot } from "@/lib/invoice-queries"
import { todayISO } from "@/lib/today"

/**
 * Puts the one shared demo account back to a full set of sample data, in one transaction.
 * Every delete and update is filtered by that account's id.
 */
export async function resetGuest() {
  const today = todayISO()
  const day = (offset: number) => {
    const d = new Date(`${today}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + offset)
    return d
  }
  // India time on that day.
  const at = (offset: number, time: string) => new Date(`${day(offset).toISOString().slice(0, 10)}T${time}:00+05:30`)

  return db.$transaction(
    async (tx) => {
      const user = await tx.user.upsert({
        where: { email: GUEST_EMAIL },
        update: {},
        create: { name: "Guest", email: GUEST_EMAIL },
      })
      const userId = user.id
      // Two guest sign-ins at once take turns.
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`
      // Never wipe a real account: a password or a verified (social or reset) email means someone owns it.
      if (user.passwordHash || user.emailVerified) throw new Error("The guest email belongs to a real account")

      await tx.payment.deleteMany({ where: { userId } })
      await tx.invoiceLineItem.deleteMany({ where: { invoice: { userId } } })
      await tx.invoice.deleteMany({ where: { userId } })
      await tx.client.deleteMany({ where: { userId } })
      await tx.user.update({ where: { id: userId }, data: { name: "Guest", phone: GUEST_BUSINESS.phone, image: "" } })
      await tx.business.upsert({ where: { userId }, update: GUEST_BUSINESS, create: { userId, ...GUEST_BUSINESS } })

      const clients = GUEST_CLIENTS.map((c) => ({ id: randomUUID(), userId, ...c }))
      await tx.client.createMany({ data: clients })
      // Every sent invoice shows the same business; only the client part differs.
      const { businessSnapshot } = await takeSnapshot(tx, userId, clients[0].id)

      const rows = guestInvoices().map((s, n) => {
        const c = clients[s.client]
        const item = { ...s.service, quantity: 1, ratePaise: s.rate * 100, discountPercent: 0, gstPercent: 18 }
        const amount = paiseToRupees(calculateInvoice([item], c.state === GUEST_BUSINESS.state).totalPaise)
        const id = randomUUID()
        const payments = s.payments.map((p) => ({
          userId,
          invoiceId: id,
          amount: p.percent === 100 ? amount : Math.round((amount * p.percent) / 100),
          date: day(p.day),
          mode: p.mode,
          createdAt: at(p.day, p.time),
        }))
        return {
          invoice: {
            id,
            userId,
            clientId: c.id,
            number: `${GUEST_BUSINESS.invoicePrefix}-${today.slice(0, 4)}-${String(n + 1).padStart(4, "0")}`,
            publicId: randomUUID().replace(/-/g, "").slice(0, 14),
            status: s.status,
            issueDate: day(s.issue),
            dueDate: day(s.due),
            paidDate: s.status === "paid" ? day(s.payments[s.payments.length - 1].day) : null,
            amount,
            notes: GUEST_BUSINESS.defaultNotes,
            createdAt: at(s.issue, "09:00"),
            ...(s.status === "draft"
              ? {}
              : {
                  businessSnapshot,
                  clientSnapshot: { name: c.name, email: c.email, gstin: c.gstin, state: c.state },
                }),
          },
          item: { invoiceId: id, position: 0, ...item },
          payments,
        }
      })
      await tx.invoice.createMany({ data: rows.map((r) => r.invoice) })
      await tx.invoiceLineItem.createMany({ data: rows.map((r) => r.item) })
      await tx.payment.createMany({ data: rows.flatMap((r) => r.payments) })

      return { id: userId, name: "Guest", email: GUEST_EMAIL }
    },
    { maxWait: 20_000, timeout: 30_000 }
  )
}
