"use client"

import * as React from "react"
import { toast } from "sonner"

import { saveDesignAction } from "@/app/actions/design"
import { useData } from "@/components/data-provider"
import { InvoiceDocument } from "@/components/invoices/invoice-document"
import { LogoField } from "@/components/settings/settings-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { calculateInvoice } from "@/lib/invoice-calc"
import { FOOTER_MAX, TEMPLATES, TERMS_MAX, validateDesign, type InvoiceDesign } from "@/lib/invoice-design"

const SAMPLE_ITEMS = [
  { description: "Design work", hsn: "998314", quantity: 2, ratePaise: 500000, discountPercent: 0, gstPercent: 18 },
  { description: "Hosting (1 year)", hsn: "998315", quantity: 1, ratePaise: 240000, discountPercent: 0, gstPercent: 18 },
]

export function CustomizeForm() {
  const { business, today } = useData()
  const [design, setDesign] = React.useState<InvoiceDesign>(business.design)
  const [logo, setLogo] = React.useState(business.logo)
  const [logoError, setLogoError] = React.useState<string>()
  const [pending, startTransition] = React.useTransition()
  const set = <K extends keyof InvoiceDesign>(key: K, value: InvoiceDesign[K]) =>
    setDesign((d) => ({ ...d, [key]: value }))
  const problem = validateDesign(design)

  // An unregistered sample client, so the HSN switch has a visible effect.
  const client = { id: "sample", name: "Sample Client", email: "client@example.com", phone: "", gstin: "", state: business.state || "Karnataka" }

  function save(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const res = await saveDesignAction({ ...design, logo })
      if (res.ok) toast.success("Invoice design saved")
      else toast.error(res.error)
    })
  }

  const toggle = (label: string, checked: boolean, onChange?: (v: boolean) => void, hint?: string) => (
    <label className="flex items-start gap-3 text-sm">
      <Checkbox className="mt-0.5" checked={checked} disabled={!onChange} onCheckedChange={(v) => onChange?.(v === true)} />
      <span>
        {label}
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  )

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <form onSubmit={save} className="flex flex-col gap-5 rounded-2xl border bg-card p-4">
        <LogoField logo={logo} name={business.name} error={logoError} onChange={setLogo} onError={setLogoError} />

        <label className="flex items-center justify-between gap-3 text-sm font-medium">
          Brand colour
          <Input type="color" className="h-10 w-20 p-1" value={design.brandColor} onChange={(e) => set("brandColor", e.target.value)} />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Template</legend>
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((t) => (
              <Button
                key={t}
                type="button"
                variant="outline"
                aria-pressed={design.template === t}
                className={design.template === t ? "h-11 border-primary bg-primary-soft text-primary capitalize dark:border-primary dark:bg-primary-soft" : "h-11 capitalize"}
                onClick={() => set("template", t)}
              >
                {t}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-medium">Show on invoice</legend>
          {toggle("HSN / SAC codes", design.showHsn, (v) => set("showHsn", v), "Always shown for clients with a GSTIN.")}
          {toggle("Bank and UPI details", design.showPayment, (v) => set("showPayment", v))}
          {toggle("Terms", design.showTerms, (v) => set("showTerms", v))}
          {toggle("Signature", true, undefined, "Required on a GST tax invoice.")}
        </fieldset>

        {design.showTerms && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Terms
            <Textarea rows={3} maxLength={TERMS_MAX} value={design.terms} onChange={(e) => set("terms", e.target.value)} />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Footer note
          <Input maxLength={FOOTER_MAX} placeholder="Thank you for your business." value={design.footerNote} onChange={(e) => set("footerNote", e.target.value)} />
        </label>

        {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
        <Button type="submit" size="lg" disabled={pending || !!problem}>
          {pending ? "Saving…" : "Save design"}
        </Button>
      </form>

      <section aria-label="Live preview" className="min-w-0 lg:sticky lg:top-20">
        <h2 className="mb-2 text-sm font-semibold">Live preview (sample data)</h2>
        <InvoiceDocument
          business={{ ...business, logo, design }}
          number="SAMPLE-0001"
          status="sent"
          issueDate={today}
          dueDate={today}
          client={client}
          items={SAMPLE_ITEMS}
          totals={calculateInvoice(SAMPLE_ITEMS, client.state === business.state)}
          intraState={client.state === business.state}
        />
      </section>
    </div>
  )
}
