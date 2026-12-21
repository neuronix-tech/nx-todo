import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"

interface Neighbors {
  previousId?: string
  nextId?: string
}

export function useTaskMark(
  taskId: string,
  { previousId, nextId }: Neighbors = {}
) {
  const isHighlighted = useTaskFocusStore(
    (state) => state.focusedTaskId === taskId
  )
  const isOutlined = useTaskFocusStore(
    (state) => state.focusedTaskId === taskId && state.isFromKeyboard
  )
  const isSelected = useTaskSelectionStore((state) =>
    state.selectedIds.has(taskId)
  )
  const joinsPrevious = useTaskSelectionStore(
    ({ selectedIds }) =>
      previousId !== undefined &&
      selectedIds.has(taskId) &&
      selectedIds.has(previousId)
  )
  const joinsNext = useTaskSelectionStore(
    ({ selectedIds }) =>
      nextId !== undefined && selectedIds.has(taskId) && selectedIds.has(nextId)
  )
  const isDragged = useTaskDragStore((state) => state.draggedIds.has(taskId))

  return {
    "data-task-id": taskId,
    "data-highlighted": isHighlighted || undefined,
    "data-outlined": isOutlined || undefined,
    "data-selected": isSelected || undefined,
    "data-joins-previous": joinsPrevious || undefined,
    "data-joins-next": joinsNext || undefined,
    "data-dragged": isDragged || undefined,
  }
}
