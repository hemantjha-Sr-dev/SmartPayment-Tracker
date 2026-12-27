import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { auth } from "@/auth"
import { AuthShell } from "@/components/auth-shell"
import { authFeatures } from "@/lib/auth-features"
import { SignupForm } from "@/components/signup-form"

export const metadata: Metadata = { title: "Sign up" }

export default async function Page() {
  if ((await auth())?.user?.id) redirect("/")
  return (
    <AuthShell>
      <SignupForm features={authFeatures()} />
    </AuthShell>
  )
}
