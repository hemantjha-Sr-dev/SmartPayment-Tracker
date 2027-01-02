"use server"

import { revalidatePath } from "next/cache"

import { auth } from "@/auth"
import { db } from "@/lib/db"
import { GUEST_LOCKED, isGuestEmail } from "@/lib/guest-data"
import { validateDesign, type InvoiceDesign } from "@/lib/invoice-design"

const MAX_LOGO_CHARS = 700_000

export async function saveDesignAction(
  input: InvoiceDesign & { logo: string }
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) return { ok: false, error: "You're signed out. Please log in again." }
  if (isGuestEmail(session.user?.email)) return { ok: false, error: GUEST_LOCKED }
  const problem = validateDesign(input)
  if (problem) return { ok: false, error: problem }
  if (input.logo && (!/^data:image\//.test(input.logo) || input.logo.length > MAX_LOGO_CHARS))
    return { ok: false, error: "That logo is too large. Try a smaller image." }

  const data = {
    logo: input.logo,
    brandColor: input.brandColor.toLowerCase(),
    template: input.template,
    showHsn: input.showHsn,
    showPayment: input.showPayment,
    showTerms: input.showTerms,
    terms: input.terms.trim(),
    footerNote: input.footerNote.trim(),
  }
  try {
    const user = await db.user.findUnique({ where: { id: userId }, select: { name: true, email: true } })
    if (!user) return { ok: false, error: "Account not found." }
    await db.business.upsert({
      where: { userId },
      update: data,
      create: { userId, name: `${user.name}'s business`, email: user.email, ...data },
    })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    console.error("[design] save failed:", e)
    return { ok: false, error: "Couldn't save the design. Please try again." }
  }
}
