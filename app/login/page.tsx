import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { auth } from "@/auth"
import { AuthShell } from "@/components/auth-shell"
import { authFeatures } from "@/lib/auth-features"
import { LoginForm } from "@/components/login-form"

export const metadata: Metadata = { title: "Log in" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  if ((await auth())?.user?.id) redirect("/")
  const { created, email, error } = await searchParams
  return (
    <AuthShell>
      <LoginForm
        features={authFeatures()}
        created={created === "1"}
        initialError={
          error === "verify-email"
            ? "To use Google with this email, first reset your password using “Forgot your password?”."
            : undefined
        }
        defaultEmail={typeof email === "string" ? email : undefined}
      />
    </AuthShell>
  )
}
