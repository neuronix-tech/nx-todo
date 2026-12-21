import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { useReorderStatuses } from "@/features/workflow/queries/use-reorder-statuses"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { SortableStatus } from "@/features/workflow/components/settings/sortable-status"
import { IconPlus } from "@tabler/icons-react"

interface StatusCategoryListProps {
  category: StatusCategory
  label: string
  statuses: Status[]
  taskCounts: Map<string, number>
}

export function StatusCategoryList({
  category,
  label,
  statuses,
  taskCounts,
}: StatusCategoryListProps) {
  const { mutate: reorder } = useReorderStatuses()
  const openCreate = useStatusDialogStore((state) => state.openCreate)
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function handleDragEnd({ active, over }: DragEndEvent) {
    const from = statuses.findIndex((status) => status.id === active.id)
    const to = statuses.findIndex((status) => status.id === over?.id)
    if (to !== -1 && from !== to) reorder(arrayMove(statuses, from, to))
  }

  return (
    <section aria-label={label}>
      <header className="flex h-9 items-center justify-between bg-muted/60 pr-2 pl-4">
        <h3 className="text-xs font-medium text-muted-foreground">{label}</h3>
        <Hint label={`New status in ${label}`}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`New status in ${label}`}
            className="text-muted-foreground"
            onClick={() => openCreate(category)}
          >
            <IconPlus />
          </Button>
        </Hint>
      </header>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={statuses}
          strategy={verticalListSortingStrategy}
        >
          <ul className="divide-y">
            {statuses.map((status) => (
              <SortableStatus
                key={status.id}
                status={status}
                taskCount={taskCounts.get(status.id) ?? 0}
                isLast={statuses.length === 1}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </section>
  )
}
