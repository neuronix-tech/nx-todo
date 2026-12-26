import { PLACE_MARK_ID } from "@/features/tasks/constants/place-mark"
import { cn } from "@/lib/utils"

export function PlaceMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-slot={PLACE_MARK_ID}
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-row-selected opacity-0",
        "inset-ring inset-ring-row-outline group-data-selected/task:bg-row-selected-highlight",
        className
      )}
    />
  )
}
