import { useState } from "react"
import {
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"

import { useMoveTask } from "@/features/tasks/queries/use-move-task"
import { detectDropTarget } from "@/features/tasks/utils/detect-drop-target"
import { findNextTaskId } from "@/features/tasks/utils/find-next-task-id"
import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

interface DragPreview {
  task: Task
  tasks: Task[]
}

const DRAG_DISTANCE_PX = 5

export function useStatusDrag(tasks: Task[], statuses: Status[]) {
  const [preview, setPreview] = useState<DragPreview | null>(null)
  const { mutate: move } = useMoveTask()
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE_PX },
    })
  )
  const shownTasks = preview?.tasks ?? tasks
  const targetStatusId =
    preview && shownTasks.find((task) => task.id === preview.task.id)?.statusId

  function handleDragStart({ active }: DragStartEvent) {
    const task = tasks.find((current) => current.id === active.id)
    if (task) setPreview({ task, tasks })
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || !preview) return
    const current = shownTasks.find((task) => task.id === active.id)
    const target = shownTasks.find((task) => task.id === over.id)
    const statusId =
      target?.statusId ?? statuses.find((status) => status.id === over.id)?.id
    if (!current || !statusId || current.statusId === statusId) return
    setPreview({
      ...preview,
      tasks: reorderTasks(shownTasks, current.id, statusId, target?.id ?? null),
    })
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const moved = shownTasks.find((task) => task.id === active.id)
    if (preview && moved && over) {
      const nextTaskId = findNextTaskId({
        column: shownTasks
          .filter((task) => task.statusId === moved.statusId)
          .map((task) => task.id),
        taskId: moved.id,
        overId: String(over.id),
        isNewColumn: moved.statusId !== preview.task.statusId,
      })
      move({ task: preview.task, statusId: moved.statusId, nextTaskId })
    }
    setPreview(null)
  }

  return {
    groups: statuses.map((status) => ({
      status,
      tasks: shownTasks.filter((task) => task.statusId === status.id),
      isTarget: status.id === targetStatusId,
    })),
    draggedTask: preview?.task ?? null,
    dragProps: {
      sensors,
      collisionDetection: detectDropTarget,
      onDragStart: handleDragStart,
      onDragOver: handleDragOver,
      onDragEnd: handleDragEnd,
      onDragCancel: () => setPreview(null),
    },
  }
}
