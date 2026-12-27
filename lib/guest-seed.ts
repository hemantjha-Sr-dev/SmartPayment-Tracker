import type { Prisma } from "@/generated/prisma/client"
import {
  calculateInvoice,
  paiseToRupees,
  rupeesToPaise,
} from "@/lib/invoice-calc"
import { takeSnapshot } from "@/lib/invoice-queries"
import { todayISO } from "@/lib/today"

export const GUEST_DOMAIN = "guest.paylane.app"

const day = (offset: number) => {
  const d = new Date(`${todayISO()}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + offset)
  return d
}

const BUSINESS_STATE = "Karnataka"

const CLIENTS = [
  {
    name: "Saffron Labs",
    email: "accounts@saffronlabs.example",
    phone: "9876500001",
    gstin: "",
    state: "Karnataka",
  },
  {
    name: "Northwind Traders",
    email: "billing@northwind.example",
    phone: "9876500002",
    gstin: "27AABCN1234F1Z5",
    state: "Maharashtra",
  },
  {
    name: "Bluebird Studio",
    email: "hello@bluebird.example",
    phone: "9876500003",
    gstin: "",
    state: "Delhi",
  },
]

type Seed = {
  client: number
  status: "draft" | "sent" | "paid"
  issue: number // days from today
  due: number
  items: {
    description: string
    hsn: string
    quantity: number
    rate: string
    gst: number
  }[]
  paid?: number
}

const INVOICES: Seed[] = [
  {
    client: 0,
    status: "paid",
    issue: -40,
    due: -25,
    paid: -30,
    items: [
      {
        description: "Website design: homepage",
        hsn: "998314",
        quantity: 1,
        rate: "45000",
        gst: 18,
      },
    ],
  },
  {
    client: 1,
    status: "paid",
    issue: -28,
    due: -13,
    paid: -15,
    items: [
      {
        description: "Monthly retainer",
        hsn: "998313",
        quantity: 1,
        rate: "30000",
        gst: 18,
      },
    ],
  },
  {
    client: 2,
    status: "sent",
    issue: -22,
    due: -7,
    items: [
      {
        description: "Logo and brand kit",
        hsn: "998391",
        quantity: 1,
        rate: "18000",
        gst: 18,
      },
    ],
  }, // overdue
  {
    client: 0,
    status: "sent",
    issue: -5,
    due: 10,
    items: [
      {
        description: "SEO audit",
        hsn: "998314",
        quantity: 2,
        rate: "7500",
        gst: 18,
      },
    ],
  },
  {
    client: 1,
    status: "sent",
    issue: -2,
    due: 13,
    items: [
      {
        description: "App maintenance (hours)",
        hsn: "998313",
        quantity: 12,
        rate: "1500",
        gst: 18,
      },
    ],
  },
  {
    client: 2,
    status: "draft",
    issue: 0,
    due: 15,
    items: [
      {
        description: "Social media creatives",
        hsn: "998397",
        quantity: 10,
        rate: "1200",
        gst: 18,
      },
    ],
  },
]

/** A filled-in business plus sample clients and invoices, so a guest sees a working dashboard straight away. */
export async function seedGuest(tx: Prisma.TransactionClient, userId: string) {
  const clients = []
  for (const c of CLIENTS)
    clients.push(await tx.client.create({ data: { userId, ...c } }))

  const year = todayISO().slice(0, 4)
  let n = 0
  for (const s of INVOICES) {
    const client = clients[s.client]
    const items = s.items.map((it) => ({
      description: it.description,
      hsn: it.hsn,
      quantity: it.quantity,
      ratePaise: rupeesToPaise(it.rate) ?? 0,
      discountPercent: 0,
      gstPercent: it.gst,
    }))
    const total = calculateInvoice(
      items,
      client.state === BUSINESS_STATE
    ).totalPaise
    const amount = paiseToRupees(total)
    n += 1
    const invoice = await tx.invoice.create({
      data: {
        userId,
        clientId: client.id,
        number: `DEMO-${year}-${String(n).padStart(4, "0")}`,
        publicId: crypto.randomUUID().replace(/-/g, "").slice(0, 14),
        status: s.status,
        issueDate: day(s.issue),
        dueDate: day(s.due),
        paidDate: s.paid === undefined ? null : day(s.paid),
        amount,
        notes: "Thank you for your business.",
        ...(s.status === "draft"
          ? {}
          : await takeSnapshot(tx, userId, client.id)),
        lineItems: {
          create: items.map((it, position) => ({ position, ...it })),
        },
      },
    })
    if (s.status === "paid")
      await tx.payment.create({
        data: {
          userId,
          invoiceId: invoice.id,
          amount,
          date: day(s.paid!),
          mode: "upi",
        },
      })
  }
}

export const GUEST_BUSINESS = {
  name: "Demo Business",
  address: "12, MG Road, Bengaluru, Karnataka 560001",
  gstin: "29ABCDE1234F1Z5",
  state: BUSINESS_STATE,
  accountName: "Demo Business",
  bankName: "HDFC Bank, MG Road",
  accountNumber: "50100123456789",
  ifsc: "HDFC0000123",
  upiId: "demo@okhdfcbank",
  invoicePrefix: "DEMO",
}
