import type { InvoiceDesign } from "./invoice-design.ts"

// Shared types. Everything here is stored in the database; see lib/invoice-queries.ts and lib/data-helpers.ts.

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue"

export type Client = {
  id: string
  name: string
  email: string
  phone: string // 10-digit Indian mobile number
  gstin: string // 15-char GSTIN, or "" for unregistered clients
  state: string // one of INDIAN_STATES[].name
}

// All states and union territories with their GST state codes (first two digits of a GSTIN), A to Z.
export const INDIAN_STATES = [
  { code: "35", name: "Andaman & Nicobar Islands" },
  { code: "37", name: "Andhra Pradesh" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "18", name: "Assam" },
  { code: "10", name: "Bihar" },
  { code: "04", name: "Chandigarh" },
  { code: "22", name: "Chhattisgarh" },
  { code: "26", name: "Dadra & Nagar Haveli and Daman & Diu" },
  { code: "07", name: "Delhi" },
  { code: "30", name: "Goa" },
  { code: "24", name: "Gujarat" },
  { code: "06", name: "Haryana" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "01", name: "Jammu & Kashmir" },
  { code: "20", name: "Jharkhand" },
  { code: "29", name: "Karnataka" },
  { code: "32", name: "Kerala" },
  { code: "38", name: "Ladakh" },
  { code: "31", name: "Lakshadweep" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "27", name: "Maharashtra" },
  { code: "14", name: "Manipur" },
  { code: "17", name: "Meghalaya" },
  { code: "15", name: "Mizoram" },
  { code: "13", name: "Nagaland" },
  { code: "21", name: "Odisha" },
  { code: "34", name: "Puducherry" },
  { code: "03", name: "Punjab" },
  { code: "08", name: "Rajasthan" },
  { code: "11", name: "Sikkim" },
  { code: "33", name: "Tamil Nadu" },
  { code: "36", name: "Telangana" },
  { code: "16", name: "Tripura" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "05", name: "Uttarakhand" },
  { code: "19", name: "West Bengal" },
]

export type InvoiceLineItem = {
  description: string
  /** HSN (goods) or SAC (services) code, optional. */
  hsn?: string
  quantity: number
  ratePaise: number
  discountPercent: number
  gstPercent: number
}

export const PAYMENT_MODES = ["upi", "bank", "cash", "cheque", "card", "other"] as const
export type PaymentMode = (typeof PAYMENT_MODES)[number]
export const PAYMENT_MODE_LABELS: Record<PaymentMode, string> = {
  upi: "UPI",
  bank: "Bank transfer",
  cash: "Cash",
  cheque: "Cheque",
  card: "Card",
  other: "Other",
}

export type Payment = {
  amount: number // whole rupees
  date: string // ISO yyyy-mm-dd
  mode: PaymentMode
  at?: string // when it was recorded (ISO timestamp)
}

export type Invoice = {
  id: string
  /** Unguessable id used in the client-facing link /invoice/<publicId>. */
  publicId: string
  clientId: string
  issueDate: string // ISO yyyy-mm-dd
  dueDate: string
  amount: number // INR, whole rupees (the payable total)
  status: InvoiceStatus
  /** ISO date the invoice was paid (set when marked paid). */
  paidDate?: string
  /** Money received so far, oldest first. */
  payments: Payment[]
  /** Details as they were when the invoice was sent; absent on drafts. */
  frozen?: {
    business?: Omit<Business, "logo" | "design">
    client?: Pick<Client, "name" | "email" | "gstin" | "state">
  }
  // Only present on invoices created through the new-invoice form.
  lineItems?: InvoiceLineItem[]
  notes?: string
}

// The business issuing the invoices. Its state decides CGST + SGST vs IGST.
// Edited from /dashboard/settings; everything reads it at render time.
export type Business = {
  name: string
  /** Data URL of the uploaded logo, or "" for none. */
  logo: string
  email: string
  phone: string
  address: string
  gstin: string
  state: string
  bank: {
    accountName: string
    bankName: string
    accountNumber: string
    ifsc: string
  }
  /** Optional: "" hides the UPI block on invoices. */
  upiId: string
  /** Look of the invoice (Customize invoice page). Always current, never frozen. */
  design: InvoiceDesign
}

/** Invoice defaults from Settings (Invoice tab). */
export type InvoiceSettings = {
  /** Invoice numbers look like <prefix>-<year>-<4 digits>. */
  prefix: string
  dueDays: number
  defaultGst: number
  notes: string
}
