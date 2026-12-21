import { statusCategory } from "@/features/workflow/constants/status-categories"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { Status } from "@/types/bindings/workflow"

import { IconCircle } from "@tabler/icons-react"

interface StatusIconProps {
  status: Pick<Status, "category" | "color"> | undefined
  className?: string
}

export function StatusIcon({ status, className }: StatusIconProps) {
  const CategoryIcon =
    (status && statusCategory(status.category)?.icon) ?? IconCircle

  return (
    <CategoryIcon
      aria-hidden
      data-status-category={status?.category}
      className={cn(
        "size-3.5 shrink-0",
        toneClasses(status?.color ?? "zinc").text,
        className
      )}
    />
  )
}
