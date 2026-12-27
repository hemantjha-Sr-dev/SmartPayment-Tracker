import type { InvoiceDocumentProps } from "@/components/invoices/invoice-document"
import { getInvoiceLineItems, isIntraState, receivedAmount } from "@/lib/data-helpers"
import { calculateInvoice } from "@/lib/invoice-calc"
import type { Business, Client, Invoice } from "@/lib/types"

/** The business and client to print: as sent if the invoice has them, else the current ones. */
export function partiesFor(
  inv: Invoice | undefined,
  clientId: string,
  client: Client | undefined,
  business: Business
) {
  const sent = inv?.frozen
  return {
    business: sent?.business ? { ...sent.business, logo: business.logo, design: business.design } : business,
    client:
      sent?.client && clientId === inv!.clientId ? { ...sent.client, id: clientId, phone: "" } : client,
  }
}

/** Everything InvoiceDocument needs to draw a saved invoice. */
export function toDocumentProps(
  inv: Invoice,
  currentClient: Client | undefined,
  currentBusiness: Business
): InvoiceDocumentProps {
  const { business, client } = partiesFor(inv, inv.clientId, currentClient, currentBusiness)
  const intraState = client ? isIntraState(client, business) : null
  const items = getInvoiceLineItems(inv)
  return {
    business,
    number: inv.id,
    status: inv.status,
    issueDate: inv.issueDate,
    dueDate: inv.dueDate,
    client,
    items,
    totals: calculateInvoice(items, intraState === true),
    intraState,
    notes: inv.notes,
    paidDate: inv.paidDate,
    received: receivedAmount(inv),
  }
}
