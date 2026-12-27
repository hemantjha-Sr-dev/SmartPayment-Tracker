# smart-payment (Paylane)
GST invoicing app. Next.js 16.5.1, React 19, Prisma 7 + `pg` on Supabase Postgres, Auth.js (next-auth v5 beta). No Supabase client SDK.

## Routes (from file tree)
- `/` home; `/dashboard/clients`; `/dashboard/settings`; `/dashboard/customize` (invoice design)
- `/dashboard/invoices`, `/new`, `/[id]`, `/[id]/edit`
- `/login`, `/signup`, `/forgot-password`, `/reset-password`
- `/invoice/[publicId]` shared invoice view; `/api/auth/[...nextauth]`
- Server actions in `app/actions/`: auth, clients, design, invoices, profile, settings

## DB tables (id on all)
- **User**: name, email (unique), passwordHash?, phone, image, resetTokenHash? (unique), resetExpiresAt?, emailVerified?, sessionVersion, createdAt, updatedAt
- **Business** (one per user): userId (unique), name, logo, email, phone, address, gstin, state, accountName, bankName, accountNumber, ifsc, upiId, invoicePrefix, dueDays, defaultGst, defaultNotes, brandColor, template, showHsn, showPayment, showTerms, terms, footerNote, updatedAt
- **Client**: userId, name, email, phone, gstin, state, createdAt, updatedAt
- **Invoice**: userId, clientId, number (unique per user), publicId (unique), issueDate, dueDate, paidDate?, status (draft/sent/paid/overdue), amount (whole rupees), notes?, businessSnapshot?, clientSnapshot? (set when sent), createdAt, updatedAt
- **InvoiceLineItem**: invoiceId, position, description, hsn?, quantity, ratePaise, discountPercent, gstPercent
- **Payment**: userId, invoiceId, amount (whole rupees), date, mode, createdAt
- **RateLimit**: key, count, resetAt

## Auth and isolation
- Auth.js JWT sessions; password + Google. A password reset ends older sessions (`sessionVersion`)
- Google won't link to a password account whose email is unverified
- Login and reset are rate limited (`lib/rate-limit.ts`); reset links use `APP_URL`
- Actions take the user ID from the session; composite keys tie Invoice to its Client, Payment to its Invoice
- RLS on all tables with no policies; Prisma connects as the owner role

## Open items
- No signup email verification; email sending needs a verified Resend domain
- Invoice links can't be revoked; payments can't be edited or deleted
- One user per business (no teams)
