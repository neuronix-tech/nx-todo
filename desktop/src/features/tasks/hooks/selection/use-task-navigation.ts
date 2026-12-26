import { useLayoutEffect } from "react"

import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import type { Task } from "@/types/bindings/tasks"

interface TaskNavigation {
  listKey: string
  canSelect: boolean
  columns: Task[][] | null
  groups?: TaskGroup[]
}

const NO_GROUPS: TaskGroup[] = []
const NO_LIST = { listKey: "", canSelect: false, columns: [], groups: [] }

export function useTaskNavigation({
  listKey,
  canSelect,
  columns,
  groups = NO_GROUPS,
}: TaskNavigation) {
  const showColumns = useTaskFocusStore((state) => state.showList)
  const showSelection = useTaskSelectionStore((state) => state.showList)

  useLayoutEffect(() => {
    if (!columns) return
    const list = {
      listKey,
      canSelect,
      columns: columns.map((tasks) => tasks.map(({ id }) => id)),
      groups: groups.map(({ status, isCollapsed, tasks }) => ({
        id: status.id,
        isCollapsed,
        taskIds: tasks.map(({ id }) => id),
      })),
    }
    showColumns(list)
    showSelection(list)
  }, [listKey, canSelect, columns, groups, showColumns, showSelection])

  useLayoutEffect(() => () => showColumns(NO_LIST), [showColumns])
}
