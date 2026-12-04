import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { useReorderStatuses } from "@/features/workflow/queries/use-reorder-statuses"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"

import { EditableList } from "@/components/data-display/editable-list"
import { PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { DeleteStatusDialog } from "@/features/workflow/components/dialogs/delete-status-dialog"
import { StatusDialog } from "@/features/workflow/components/dialogs/status-dialog"
import { SortableStatus } from "@/features/workflow/components/settings/sortable-status"
import { IconPlus } from "@tabler/icons-react"

export function StatusesSection() {
  const { data: statuses = [] } = useStatuses()
  const { mutate: reorder } = useReorderStatuses()
  const openCreate = useStatusDialogStore((state) => state.openCreate)

  function handleDragEnd({ active, over }: DragEndEvent) {
    const from = statuses.findIndex((status) => status.id === active.id)
    const to = statuses.findIndex((status) => status.id === over?.id)
    if (to !== -1 && from !== to) reorder(arrayMove(statuses, from, to))
  }

  return (
    <PageSection
      title="Statuses"
      description="Each status is a column of your board. Drag them to change the order."
      actions={
        <Button variant="outline" size="sm" onClick={openCreate}>
          <IconPlus />
          Status
        </Button>
      }
    >
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={statuses}
          strategy={verticalListSortingStrategy}
        >
          <EditableList>
            {statuses.map((status) => (
              <SortableStatus
                key={status.id}
                status={status}
                canDelete={statuses.length > 1}
              />
            ))}
          </EditableList>
        </SortableContext>
      </DndContext>
      <StatusDialog />
      <DeleteStatusDialog />
    </PageSection>
  )
}
