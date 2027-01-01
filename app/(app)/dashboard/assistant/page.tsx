import type { Metadata } from "next"

import { questionsLeftAction } from "@/app/actions/assistant"
import { AssistantChat } from "@/components/assistant/assistant-chat"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = { title: "GST Assistant" }

export default async function AssistantPage() {
  const left = await questionsLeftAction()
  return (
    <>
      <div className="contents xl:hidden">
        <SiteHeader title="GST Assistant" showNewInvoice={false} hideSearch backHref="/" />
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4 lg:py-6">
        <h1 className="hidden text-2xl font-semibold tracking-tight xl:block">GST Assistant</h1>
        <AssistantChat initialLeft={left} />
      </div>
    </>
  )
}
