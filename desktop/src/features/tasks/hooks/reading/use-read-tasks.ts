import { useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"

import {
  isTaskList,
  readOpenTaskId,
} from "@/features/navigation/utils/page-paths"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import type { Task } from "@/types/bindings/tasks"

function shownOrder(): string[] {
  return isTaskList(window.location.pathname)
    ? useTaskFocusStore.getState().columns.flat()
    : []
}

function readHighlightedId(): string | null {
  const { focusedTaskId } = useTaskFocusStore.getState()
  return focusedTaskId !== null && shownOrder().includes(focusedTaskId)
    ? focusedTaskId
    : null
}

function readSelectedIds(): string[] {
  const { selectedIds } = useTaskSelectionStore.getState()
  return selectedIds.size === 0
    ? []
    : shownOrder().filter((id) => selectedIds.has(id))
}

function readTargetIds(): string[] {
  const openedId = readOpenTaskId(window.location.pathname)
  if (openedId !== null) return [openedId]
  const selected = readSelectedIds()
  if (selected.length > 0) return selected
  const highlighted = readHighlightedId()
  return highlighted === null ? [] : [highlighted]
}

function readIdsAround(taskId: string): string[] {
  const selected = readSelectedIds()
  return selected.includes(taskId) ? selected : [taskId]
}

export function useReadTasks() {
  const queryClient = useQueryClient()

  return useMemo(() => {
    function readTasks(ids: string[]): Task[] {
      const tasks = queryClient.getQueryData<Task[]>(["tasks"]) ?? []
      const byId = new Map(tasks.map((task) => [task.id, task]))
      return ids.map((id) => byId.get(id)).filter((task) => task !== undefined)
    }

    return {
      readTasks,
      readSelected: () => readTasks(readSelectedIds()),
      readTargets: () => readTasks(readTargetIds()),
      readAround: (taskId: string) => readTasks(readIdsAround(taskId)),
      readHighlighted: () => {
        const id =
          readOpenTaskId(window.location.pathname) ?? readHighlightedId()
        return id === null ? null : (readTasks([id])[0] ?? null)
      },
    }
  }, [queryClient])
}
