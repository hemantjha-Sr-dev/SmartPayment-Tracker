"use client"

import { useRouter } from "next/navigation"
import {
  PlusIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Client } from "@/lib/types"

/** Phone card menu: New invoice, Call, Edit, Delete (delete is confirmed by the page). */
export function ClientCardMenu({
  client,
  onEdit,
  onDelete,
}: {
  client: Client
  onEdit: (c: Client) => void
  onDelete: (c: Client) => void
}) {
  const router = useRouter()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${client.name}`}
        render={<Button variant="ghost" size="icon" className="size-11 shrink-0 rounded-full" />}
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          className="min-h-11"
          onClick={() => router.push(`/dashboard/invoices/new?client=${client.id}`)}
        >
          <PlusIcon />
          New invoice
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-11"
          onClick={() => window.location.assign(`tel:+91${client.phone}`)}
        >
          <PhoneIcon />
          Call
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11" onClick={() => onEdit(client)}>
          <PencilIcon />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" className="min-h-11" onClick={() => onDelete(client)}>
          <Trash2Icon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
