export const TEMPLATES = ["classic", "minimal", "bold"] as const
export type Template = (typeof TEMPLATES)[number]

/** How invoices look. Only optional parts can be switched off; what GST requires always prints. */
export type InvoiceDesign = {
  brandColor: string
  template: Template
  /** Applies to unregistered (B2C) clients only; HSN always prints when the client has a GSTIN. */
  showHsn: boolean
  showPayment: boolean
  showTerms: boolean
  terms: string
  footerNote: string
}

export const DEFAULT_COLOR = "#2f5fde"
/** Earlier defaults; designs saved with one of them follow the current default. */
export const OLD_DEFAULT_COLORS = ["#6d5bf0", "#6495ed"]
export const TERMS_MAX = 600
export const FOOTER_MAX = 160

/** White text and white paper both need this colour to be reasonably dark (about 3:1). */
export function isReadableColor(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 2.9
}

export function validateDesign(d: InvoiceDesign): string | null {
  if (!isReadableColor(d.brandColor)) return "Pick a darker brand colour so the text stays readable."
  if (!TEMPLATES.includes(d.template)) return "Choose a template."
  if ([d.showHsn, d.showPayment, d.showTerms].some((v) => typeof v !== "boolean")) return "Invalid choice."
  if (typeof d.terms !== "string" || d.terms.length > TERMS_MAX) return `Keep terms under ${TERMS_MAX} characters.`
  if (typeof d.footerNote !== "string" || d.footerNote.length > FOOTER_MAX)
    return `Keep the footer note under ${FOOTER_MAX} characters.`
  return null
}
