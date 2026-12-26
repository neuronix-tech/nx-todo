import { useEffect, useRef } from "react"
import {
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragStartEvent,
} from "@dnd-kit/core"

import { useReadTasks } from "@/features/tasks/hooks/reading/use-read-tasks"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useMoveTasks } from "@/features/tasks/queries/use-move-tasks"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { aimDrop } from "@/features/tasks/utils/drag/aim-drop"
import { readPointed } from "@/features/tasks/utils/drag/read-pointed"
import { changesOrder } from "@/features/tasks/utils/place-in-order"

const DRAG_DISTANCE_PX = 5

export function useTaskDrag(groups: TaskGroup[]) {
  const { readAround, readTasks } = useReadTasks()
  const { mutate: change } = useChangeTasks()
  const { mutate: move } = useMoveTasks()
  const pointer = useRef({ x: 0, y: 0 })
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE_PX },
    })
  )

  useEffect(() => {
    function followPointer({ clientX, clientY }: PointerEvent) {
      pointer.current = { x: clientX, y: clientY }
    }

    window.addEventListener("pointermove", followPointer, { capture: true })
    return () => {
      window.removeEventListener("pointermove", followPointer, {
        capture: true,
      })
      useTaskDragStore.getState().finish()
    }
  }, [])

  function readColumn(statusId: string) {
    const group = groups.find(({ status }) => status.id === statusId)
    return {
      statusId,
      taskIds: group?.tasks.map(({ id }) => id) ?? [],
    }
  }

  function handleDragStart({ active }: DragStartEvent) {
    const tasks = readAround(String(active.id))
    useTaskDragStore.getState().start(tasks.map(({ id }) => id))
  }

  function handleDragMove() {
    const { draggedIds, aim } = useTaskDragStore.getState()
    const place = readPointed(pointer.current)
    if (!place) {
      aim(null)
      return
    }
    aim(
      aimDrop({
        ...place,
        column: readColumn(place.statusId),
        draggedIds,
        hasOnlyOwnTasks: readTasks([...draggedIds]).every(
          ({ statusId }) => statusId === place.statusId
        ),
      })
    )
  }

  function handleDragEnd() {
    const { draggedIds, drop, finish } = useTaskDragStore.getState()
    finish()
    if (!drop) return
    const { statusId, neighbor } = drop
    const ids = [...draggedIds]
    const tasks = readTasks(ids)
    if (!neighbor) {
      const moving = tasks.filter((task) => task.statusId !== statusId)
      if (moving.length === 0) return
      change({
        tasks: moving,
        change: { field: "statusId", value: statusId },
      })
    } else if (
      tasks.some((task) => task.statusId !== statusId) ||
      changesOrder(readColumn(statusId).taskIds, ids, neighbor)
    ) {
      move({ tasks, statusId, neighbor })
    }
  }

  return {
    sensors,
    collisionDetection: pointerWithin,
    onDragStart: handleDragStart,
    onDragMove: handleDragMove,
    onDragEnd: handleDragEnd,
    onDragCancel: () => useTaskDragStore.getState().finish(),
  }
}
