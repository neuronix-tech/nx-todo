import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { cn } from "@/lib/utils"

interface DropLineProps {
  taskId: string
  isVertical?: boolean
}

export function DropLine({ taskId, isVertical = false }: DropLineProps) {
  const edge = useTaskDragStore(({ drop }) =>
    drop?.line?.taskId === taskId ? drop.line.edge : null
  )
  if (edge === null) return null

  return (
    <span
      aria-hidden
      data-slot="drop-line"
      className={cn(
        "pointer-events-none absolute z-20 rounded-full bg-selection",
        isVertical ? "inset-y-0 w-0.5" : "inset-x-0 h-0.5",
        isVertical && (edge === "before" ? "-left-1" : "-right-1"),
        !isVertical && (edge === "before" ? "-top-px" : "-bottom-px")
      )}
    />
  )
}
