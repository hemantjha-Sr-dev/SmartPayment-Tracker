import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn, initialsOf } from "@/lib/utils"

/** Round initials avatar; the soft primary tint matches the theme. */
export function ClientAvatar({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <Avatar className={cn("size-11", className)}>
      <AvatarFallback className={"bg-primary-soft text-sm font-semibold text-primary"}>
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  )
}
