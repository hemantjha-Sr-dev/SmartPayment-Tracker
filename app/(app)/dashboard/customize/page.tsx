import type { Metadata } from "next"

import { CustomizeForm } from "@/components/settings/customize-form"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = { title: "Customize invoice" }

export default function CustomizePage() {
  return (
    <>
      <div className="contents xl:hidden">
        <SiteHeader title="Customize invoice" showNewInvoice={false} hideSearch backHref="/dashboard/settings" />
      </div>
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 p-4 lg:px-6 lg:py-6">
        <h1 className="hidden text-2xl font-semibold tracking-tight xl:block">Customize invoice</h1>
        <CustomizeForm />
      </div>
    </>
  )
}
