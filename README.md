# Paylane

GST invoicing and payment tracking web app for small businesses.

## Features

- GST invoices with line items, discounts, part payments and overdue tracking
- Client management with search, filters and CSV export
- Dashboard with outstanding, paid, pending and overdue totals and revenue charts
- Invoice design: brand colour, templates, logo, terms and footer note
- Shareable invoice link with PDF download (print) and UPI payment QR
- Sign in with email and password or Google, with password reset
- Guest login with a ready-made demo account
- Light and dark themes, mobile and desktop layouts

## Tech stack

- Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui
- PostgreSQL (Supabase) with Prisma 7
- Auth.js (NextAuth v5)
- Resend for email

All business data is stored in PostgreSQL. Server actions read the signed-in user from the session, so each account sees only its own data.

## Setup

1. Install packages: `npm install`
2. Copy `.env.example` to `.env` and fill in the values:

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Database connection used by the app |
   | `DIRECT_URL` | Direct database connection used for migrations |
   | `AUTH_SECRET` | Session signing secret |
   | `APP_URL` | Public address of the app, used in password reset links |
   | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google sign-in |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Email delivery. Sending to customers needs a domain verified in Resend; without a key, emails are printed to the server console |

3. Create the database tables: `npx prisma migrate deploy`
4. Start the app: `npm run dev`

## Scripts

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm test           # unit tests
```
