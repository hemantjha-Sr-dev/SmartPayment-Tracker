import Link from "next/link"
import { CircleCheck } from "lucide-react"

import { Logo } from "@/components/logo"

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-panel-from via-panel-via to-panel-to p-10 text-panel-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-panel-foreground/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-primary/20 blur-3xl" />
        <Link href="/" className="relative w-fit [&_*]:text-panel-foreground">
          <Logo textClassName="text-xl" markClassName="size-8" />
        </Link>

        <div className="relative space-y-8">
          <div className="space-y-3">
            <h2 className="text-4xl leading-tight font-bold tracking-tight text-balance">
              Get paid faster.
            </h2>
            <p className="max-w-md text-panel-foreground/70">
              Create GST invoices and track who has paid.
            </p>
          </div>

          {/* Mock card */}
          <div className="w-full max-w-sm rounded-2xl border border-panel-foreground/15 bg-panel-foreground/10 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <p className="text-xs text-panel-foreground/60">Today&apos;s collection</p>
              <span className="rounded-full bg-panel-foreground/15 px-2 py-0.5 text-[10px] font-medium tracking-wide text-panel-foreground/80 uppercase">
                Sample data
              </span>
            </div>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              ₹1,24,580
            </p>
            <div className="mt-4 flex items-end gap-1.5">
              {[35, 55, 40, 70, 50, 85, 65, 95].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm bg-gradient-to-t from-panel-foreground/20 to-panel-foreground/70"
                  style={{ height: h * 0.5 }}
                />
              ))}
            </div>
            <p className="mt-3 text-xs text-panel-positive">
              ▲ 12.4% vs yesterday
            </p>
          </div>

          <ul className="grid gap-3 text-sm text-panel-foreground/80">
            {[
              "GST invoices with CGST/SGST/IGST",
              "Paid, pending and overdue tracking",
              "Client records in one place",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CircleCheck className="size-4 text-panel-positive" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-panel-foreground/50">© 2026 Paylane</p>
      </aside>

      {/* Form side */}
      <main className="relative flex flex-col items-center justify-center overflow-hidden p-6 md:p-8">
        {/* Phones and tablets: the brand glow from the side panel, so the page isn't plain black. */}
        <div className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-primary/25 blur-3xl lg:hidden" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-primary/20 blur-3xl lg:hidden" />
        <Link
          href="/"
          className="relative mb-6 flex flex-col items-center gap-2 lg:hidden"
        >
          <Logo textClassName="text-xl" markClassName="size-8" />
          <span className="text-xs text-muted-foreground">
            GST invoices, paid faster.
          </span>
        </Link>
        <div className="relative w-full max-w-sm max-lg:rounded-3xl max-lg:border max-lg:bg-card/60 max-lg:p-5 max-lg:backdrop-blur-md">
          {children}
        </div>
      </main>
    </div>
  )
}
