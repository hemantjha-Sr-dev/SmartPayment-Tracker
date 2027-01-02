// The demo account's data, as plain values dated relative to today. No database code here.

export const GUEST_DOMAIN = "guest.paylane.app"
export const GUEST_EMAIL = `demo@${GUEST_DOMAIN}`
export const isGuestEmail = (email: string | null | undefined) =>
  !!email?.trim().toLowerCase().endsWith(`@${GUEST_DOMAIN}`)
export const GUEST_LOCKED = "This is a demo account, so settings and profile can't be changed."

const STATE = "Karnataka"

export const GUEST_BUSINESS = {
  name: "Demo Business",
  logo: "",
  email: "hello@example.com",
  phone: "9000000000",
  address: "12, Sample Street, Bengaluru, Karnataka 560001",
  gstin: "29ABCDE1234F1Z5",
  state: STATE,
  accountName: "Demo Business",
  bankName: "Sample Bank",
  accountNumber: "00000000000000",
  ifsc: "DEMO0000000",
  upiId: "demo@example",
  invoicePrefix: "DEMO",
  dueDays: 15,
  defaultGst: 18,
  defaultNotes: "Thank you for your business.",
  brandColor: "",
  template: "classic",
  showHsn: true,
  showPayment: true,
  showTerms: true,
  terms: "Payment is due by the date shown above.",
  footerNote: "This is sample data for the demo.",
}

const client = (n: number, name: string, state: string, gstin = "") => ({
  name,
  email: `accounts${n}@example.com`,
  phone: `90000000${String(n).padStart(2, "0")}`,
  gstin,
  state,
})

export const GUEST_CLIENTS = [
  client(1, "Demo Saffron Labs", STATE),
  client(2, "Test Northwind Traders", "Maharashtra", "27AAAAA0000A1Z5"),
  client(3, "Sample Bluebird Studio", "Delhi"),
  client(4, "Demo Mango Foods", STATE, "29BBBBB0000B1Z5"),
  client(5, "Test Lotus Clinic", "Tamil Nadu"),
  client(6, "Sample Peacock Textiles", "Gujarat", "24CCCCC0000C1Z5"),
  client(7, "Demo River Logistics", "Kerala"),
  client(8, "Test Banyan Schools", STATE),
  client(9, "Sample Comet Electronics", "Telangana", "36DDDDD0000D1Z5"),
]

const SERVICES = [
  { description: "Website design", hsn: "998314" },
  { description: "Monthly retainer", hsn: "998313" },
  { description: "Logo and brand kit", hsn: "998391" },
  { description: "App maintenance", hsn: "998313" },
  { description: "SEO audit", hsn: "998314" },
  { description: "Social media creatives", hsn: "998397" },
]

export type GuestPayment = { percent: number; day: number; time: string; mode: "upi" | "bank" | "cash" | "cheque" | "card" }
export type GuestInvoice = {
  client: number
  status: "draft" | "sent" | "paid"
  issue: number // days from today
  due: number
  rate: number // rupees before GST
  service: { description: string; hsn: string }
  payments: GuestPayment[]
}

const MODES = ["upi", "bank", "cash", "cheque", "card"] as const

/** Every status the app has, plus the awkward cases: long overdue, due today, part paid, draft. */
export function guestInvoices(): GuestInvoice[] {
  const list: Omit<GuestInvoice, "service">[] = []
  const add = (
    status: GuestInvoice["status"],
    issue: number,
    due: number,
    rate: number,
    payments: [percent: number, day: number, time: string][] = []
  ) =>
    list.push({
      client: list.length % GUEST_CLIENTS.length,
      status,
      issue,
      due,
      rate,
      payments: payments.map(([percent, day, time], i) => ({ percent, day, time, mode: MODES[(list.length + i) % MODES.length] })),
    })

  // A year of history, so the 6M and 1Y charts have a curve.
  const history = [21000, 34000, 28000, 45000, 39000, 52000, 31000, 60000, 48000, 66000, 57000]
  history.forEach((rate, i) => {
    const ago = (history.length - i) * 30
    add("paid", -ago - 12, -ago + 3, rate, [[100, -ago, "11:20"]])
    add("paid", -ago + 2, -ago + 17, Math.round(rate * 0.6), [[100, -ago + 9, "16:45"]])
  })

  // Earlier in this month's window.
  add("paid", -22, -7, 18000, [[100, -20, "10:05"]])
  add("paid", -15, 0, 42000, [[100, -12, "14:30"]])
  add("paid", -9, 6, 27000, [[100, -6, "09:40"]])
  add("paid", -4, 11, 36000, [[100, -3, "17:15"]])

  // Overdue: one in every age band, the oldest is urgent.
  add("sent", -96, -75, 54000) // 60+ days
  add("sent", -60, -45, 23000) // 31-60 days
  add("sent", -35, -20, 31000, [[40, -10, "12:00"]]) // part paid
  add("sent", -18, -3, 12500)
  add("sent", -1, -1, 16500) // overdue since yesterday

  // Pending.
  add("sent", -1, 0, 22000) // due today
  add("sent", -6, 3, 9500)
  add("sent", -3, 12, 47000)
  add("sent", -1, 14, 38000, [[25, 0, "15:10"]]) // part paid today

  // Money received through today, for the 1D chart.
  add("paid", -1, 14, 8000, [[100, 0, "02:15"]])
  add("paid", -1, 14, 14000, [[100, 0, "07:40"]])
  add("paid", 0, 15, 26000, [[100, 0, "10:30"]])
  add("paid", 0, 15, 33000, [[100, 0, "13:05"]])
  add("paid", -1, 14, 19000, [[100, 0, "16:50"]])
  add("paid", 0, 15, 11000, [[100, 0, "20:25"]])

  add("draft", 0, 15, 15000)
  add("draft", 0, 15, 7200)

  // Oldest first, so invoice numbers rise with the issue date.
  return list.sort((a, b) => a.issue - b.issue).map((i, n) => ({ ...i, service: SERVICES[n % SERVICES.length] }))
}
