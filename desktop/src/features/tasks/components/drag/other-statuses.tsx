import { useDroppable } from "@dnd-kit/core"

import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { orderStatuses } from "@/features/workflow/utils/order-statuses"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { Status } from "@/types/bindings/workflow"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

interface OtherStatusesProps {
  shownIds: string[]
}

function OtherStatus({ status }: { status: Status }) {
  const { setNodeRef } = useDroppable({ id: status.id })
  const isTarget = useTaskDragStore(({ drop }) => drop?.statusId === status.id)

  return (
    <section
      ref={setNodeRef}
      aria-label={status.name}
      data-status-id={status.id}
      data-drop-target={isTarget || undefined}
      className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed bg-card px-2 text-xs font-medium data-drop-target:border-selection data-drop-target:bg-row-selected"
    >
      <StatusIcon status={status} />
      <TruncatedText text={status.name} className="max-w-full" />
    </section>
  )
}

export function OtherStatuses({ shownIds }: OtherStatusesProps) {
  const { data: statuses = [] } = useStatuses()
  const isDragging = useTaskDragStore(({ draggedIds }) => draggedIds.size > 0)
  const others = orderStatuses(statuses, "board").filter(
    ({ id }) => !shownIds.includes(id)
  )

  if (!isDragging || others.length === 0) return null

  return (
    <div className="absolute inset-y-0 right-0 z-30 flex w-36 animate-in flex-col gap-1.5 overflow-y-auto border-l bg-background p-2 fade-in-0 slide-in-from-right-4">
      {others.map((status) => (
        <OtherStatus key={status.id} status={status} />
      ))}
    </div>
  )
}
