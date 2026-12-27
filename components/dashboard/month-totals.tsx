"use client"

import { useData } from "@/components/data-provider"
import { Card, CardContent } from "@/components/ui/card"
import { formatINR, formatPaise } from "@/lib/format"

export function MonthTotals() {
  const { getMonthTotals } = useData()
  const t = getMonthTotals()
  const items = [
    { label: "Sales this month", value: formatINR(t.sales) },
    { label: "Received this month", value: formatINR(t.received) },
    { label: "Pending (all)", value: formatINR(t.pending) },
    { label: "GST this month", value: formatPaise(t.gstPaise) },
  ]
  return (
    <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((x) => (
        <Card key={x.label} className="[--card-spacing:--spacing(3)]">
          <CardContent>
            <p className="text-xs text-muted-foreground">{x.label}</p>
            <p className="text-lg font-semibold tabular-nums">{x.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
