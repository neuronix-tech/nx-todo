import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTaskColumns } from "@/features/tasks/hooks/layout/use-task-columns"
import { groupTasks } from "@/features/tasks/utils/group-tasks"
import { sortByColumn } from "@/features/tasks/utils/sort-by-column"
import { usePageView } from "@/features/views/hooks/use-page-view"
import type { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"
import { useTableSort } from "@/features/views/hooks/use-table-sort"
import { useViewStore } from "@/features/views/store/view-store"

const NONE: string[] = []

export function useTaskGroups({
  tasks,
  statuses,
  olderCounts,
}: ReturnType<typeof useVisibleTasks>) {
  const { path } = useTaskListPage()
  const { layout } = usePageView()
  const collapsed = useViewStore((state) => state.collapsedGroups[path] ?? NONE)
  const { sort: tableSort } = useTableSort()
  const columns = useTaskColumns()
  const isBoard = layout === "board"
  const canSort = columns.some(
    ({ id, sortValue }) => id === tableSort?.columnId && sortValue !== undefined
  )
  const sort = layout === "table" && canSort ? tableSort : null

  const groups = useMemo(
    () =>
      groupTasks({
        tasks,
        statuses,
        olderCounts,
        collapsedIds: isBoard ? NONE : collapsed,
        sortGroup: sort && ((own) => sortByColumn(own, columns, sort)),
      }).filter(
        ({ tasks: own, olderCount }) =>
          isBoard || own.length > 0 || olderCount > 0
      ),
    [tasks, statuses, olderCounts, isBoard, collapsed, sort, columns]
  )
  const shown = useMemo(() => {
    const lists = groups.map((group) => (group.isCollapsed ? [] : group.tasks))
    return isBoard ? lists : [lists.flat()]
  }, [groups, isBoard])

  return { groups, shown }
}
