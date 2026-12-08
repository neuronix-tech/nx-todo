import { useCreateTaskStore } from "@/features/tasks/store/create-task-store"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import {
  IconArrowsDiagonal,
  IconArrowsDiagonalMinimize2,
  IconSquarePlus,
  IconX,
} from "@tabler/icons-react"

interface CreateTaskHeaderProps {
  canExpand: boolean
  onClose: () => void
}

export function CreateTaskHeader({
  canExpand,
  onClose,
}: CreateTaskHeaderProps) {
  const isExpanded = useCreateTaskStore((state) => state.isExpanded)
  const toggleExpanded = useCreateTaskStore((state) => state.toggleExpanded)
  const expandLabel = isExpanded ? "Shrink form" : "Expand form"

  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-3">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <IconSquarePlus className="size-3.5" />
        New task
      </span>
      <div className="flex items-center gap-0.5">
        {canExpand && (
          <Hint label={expandLabel} shortcut="⌘⇧E">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={expandLabel}
              onClick={toggleExpanded}
            >
              {isExpanded ? (
                <IconArrowsDiagonalMinimize2 />
              ) : (
                <IconArrowsDiagonal />
              )}
            </Button>
          </Hint>
        )}
        <Hint label="Close form" shortcut="Esc">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close form"
            onClick={onClose}
          >
            <IconX />
          </Button>
        </Hint>
      </div>
    </div>
  )
}
