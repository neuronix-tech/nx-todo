import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import type { Status } from "@/types/bindings/workflow"

import { EditableListItem } from "@/components/data-display/editable-list"
import { ToneDot } from "@/components/data-display/tone-dot"
import { IconGripVertical } from "@tabler/icons-react"

interface SortableStatusProps {
  status: Status
  canDelete: boolean
}

export function SortableStatus({ status, canDelete }: SortableStatusProps) {
  const { openEdit, openDelete } = useStatusDialogStore()
  const { setNodeRef, attributes, listeners, transform, transition } =
    useSortable({ id: status.id })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <EditableListItem
        leading={
          <button
            type="button"
            aria-label={`Move ${status.name}`}
            className="text-muted-foreground"
            {...attributes}
            {...listeners}
          >
            <IconGripVertical className="size-3.5" />
          </button>
        }
        icon={<ToneDot color={status.color} />}
        name={status.name}
        itemLabel="status"
        onEdit={() => openEdit(status)}
        onDelete={canDelete ? () => openDelete(status) : undefined}
      />
    </div>
  )
}
