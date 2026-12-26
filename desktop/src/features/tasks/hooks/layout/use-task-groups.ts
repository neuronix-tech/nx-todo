import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { groupTasks } from "@/features/tasks/utils/group-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"
import type { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"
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
  const isBoard = layout === "board"

  const groups = useMemo(
    () =>
      groupTasks({
        tasks,
        statuses,
        olderCounts,
        collapsedIds: isBoard ? NONE : collapsed,
      }).filter(
        ({ tasks: own, olderCount }) =>
          isBoard || own.length > 0 || olderCount > 0
      ),
    [tasks, statuses, olderCounts, isBoard, collapsed]
  )
  const shown = useMemo(() => {
    const lists = groups.map((group) => (group.isCollapsed ? [] : group.tasks))
    return isBoard ? lists : [lists.flat()]
  }, [groups, isBoard])

  return { groups, shown }
}
