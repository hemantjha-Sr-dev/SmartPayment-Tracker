import bcrypt from "bcryptjs"
import NextAuth, { CredentialsSignin } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"

import { authConfig } from "@/auth.config"
import { db } from "@/lib/db"
import { isGuestEmail } from "@/lib/guest-data"
import { resetGuest } from "@/lib/guest-seed"
import { googleClientId, googleClientSecret } from "@/lib/google-env"
import { loginSchema, normalizeEmail } from "@/lib/auth-validation"
import { allowAttempt, clientIp } from "@/lib/rate-limit"

class RateLimited extends CredentialsSignin {
  code = "rate_limited"
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    // Google sign-in: find the account with that email, or create it (with its empty Business) the first time.
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true
      const email = normalizeEmail(profile?.email)
      if (!email || isGuestEmail(email) || profile?.email_verified !== true) return false
      const existing = await db.user.findUnique({ where: { email }, select: { passwordHash: true, emailVerified: true } })
      // Whoever set this password never proved they own the email, so don't hand them this Google sign-in.
      if (existing?.passwordHash && !existing.emailVerified) return "/login?error=verify-email"
      if (!existing) {
        const name = String(profile?.name ?? email.split("@")[0])
        await db.user.create({
          data: {
            name,
            email,
            emailVerified: new Date(),
            image: String(profile?.picture ?? ""),
            business: { create: { name: `${name}'s business`, email } },
          },
        })
      }
      return true
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "google") {
        // Google's own id isn't ours: use the id of the account in our database.
        const found = await db.user.findUnique({
          where: { email: normalizeEmail(profile?.email) },
          select: { id: true, sessionVersion: true },
        })
        if (found) {
          token.id = found.id
          token.ver = found.sessionVersion
        }
        return token
      }
      if (user?.id) token.id = user.id
      if (!token.id) return token
      const current = await db.user.findUnique({ where: { id: String(token.id) }, select: { sessionVersion: true } })
      if (!current) return null
      if (user) token.ver = current.sessionVersion
      // A password reset raises the version, which ends every older session.
      else if (Number(token.ver ?? 0) !== current.sessionVersion) return null
      return token
    },
  },
  providers: [
    Google({ clientId: googleClientId, clientSecret: googleClientSecret }),
    // Takes no input and can only ever sign in to the demo account.
    Credentials({
      id: "guest",
      credentials: {},
      async authorize(_, request) {
        if (!(await allowAttempt(`guest:ip:${clientIp(request.headers)}`, 10, 60))) throw new RateLimited()
        return resetGuest()
      },
    }),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = loginSchema(raw as Record<string, unknown>)
        if (!parsed.ok) return null
        // Checked here so that posting straight to the Auth.js endpoint is limited too.
        if (
          !(await allowAttempt(`login:ip:${clientIp(request.headers)}`, 30, 15)) ||
          !(await allowAttempt(`login:email:${parsed.email}`, 10, 15))
        )
          throw new RateLimited()
        const user = await db.user.findUnique({ where: { email: parsed.email } })
        if (!user?.passwordHash) return null
        const ok = await bcrypt.compare(parsed.password, user.passwordHash)
        return ok ? { id: user.id, name: user.name, email: user.email } : null
      },
    }),
  ],
})
