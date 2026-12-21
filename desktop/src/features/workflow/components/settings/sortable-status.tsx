import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { lastStatusReason } from "@/features/workflow/utils/last-status-reason"
import { countOf } from "@/lib/format/count-of"
import { cn } from "@/lib/utils"
import type { Status } from "@/types/bindings/workflow"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import {
  IconDots,
  IconGripVertical,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react"

interface SortableStatusProps {
  status: Status
  taskCount: number
  isLast: boolean
}

const REVEALED =
  "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"

export function SortableStatus({
  status,
  taskCount,
  isLast,
}: SortableStatusProps) {
  const { openEdit, openDelete } = useStatusDialogStore()
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: status.id })
  const moveLabel = isLast
    ? "Add another status to reorder"
    : `Move ${status.name}`
  const optionsLabel = `Open options of ${status.name}`

  return (
    <li
      ref={setNodeRef}
      aria-label={status.name}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "group relative flex h-10 items-center gap-2.5 bg-card pr-2 pl-1.5 text-xs",
        isDragging && "z-10 shadow-md"
      )}
    >
      <Hint label={moveLabel}>
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={moveLabel}
          aria-disabled={isLast}
          className={cn(
            "flex h-6 w-4 items-center justify-center rounded text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
            REVEALED
          )}
        >
          <IconGripVertical className="size-3.5" />
        </button>
      </Hint>
      <StatusIcon status={status} className="size-4" />
      <TruncatedText text={status.name} className="font-medium" />
      <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
        {countOf(taskCount, "tasks")}
      </span>
      <DropdownMenu>
        <Hint label={optionsLabel}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={optionsLabel}
                className={REVEALED}
              />
            }
          >
            <IconDots />
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem onClick={() => openEdit(status)}>
            <IconPencil />
            Edit status
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={isLast}
            onClick={() => openDelete(status)}
          >
            <IconTrash />
            Delete status
          </DropdownMenuItem>
          {isLast && (
            <p className="px-2 pt-1 pb-1.5 text-[0.6875rem]/relaxed text-muted-foreground">
              {lastStatusReason(status.category)}
            </p>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}
