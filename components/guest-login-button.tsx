"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, UserRound } from "lucide-react"
import { toast } from "sonner"

import { guestLoginAction } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"

/** One tap into a demo account with sample data: no signup needed. */
export function GuestLoginButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)

  async function go() {
    setPending(true)
    const res = await guestLoginAction()
    if (!res.ok) {
      setPending(false)
      toast.error(res.error ?? "Couldn't start a guest session.")
      return
    }
    router.push("/")
    router.refresh() // stays in the loading state until the dashboard replaces this page
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      className="h-11 w-full gap-2 text-base"
      disabled={disabled || pending}
      onClick={go}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <UserRound className="size-4" />
      )}
      {pending ? "Setting up your demo…" : "Continue as guest"}
    </Button>
  )
}
