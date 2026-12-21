import type { ListFocus } from "@/features/tasks/types/list-focus"
import type { TaskPageList } from "@/features/tasks/types/task-page-list"
import { findSurvivor } from "@/features/tasks/utils/selection/find-survivor"

export function keepFocus(
  previous: TaskPageList & ListFocus,
  next: TaskPageList
): ListFocus {
  const { focusedTaskId, focusedGroupId } = previous
  if (next.listKey !== previous.listKey) {
    return { focusedTaskId, focusedGroupId: null }
  }
  if (focusedGroupId !== null) {
    const isShown = next.groups.some(({ id }) => id === focusedGroupId)
    return {
      focusedTaskId: null,
      focusedGroupId: isShown ? focusedGroupId : null,
    }
  }
  const home = previous.groups.find(
    ({ taskIds }) => focusedTaskId !== null && taskIds.includes(focusedTaskId)
  )
  const folded = next.groups.find(
    ({ id, isCollapsed, taskIds }) =>
      isCollapsed &&
      id === home?.id &&
      focusedTaskId !== null &&
      taskIds.includes(focusedTaskId)
  )
  if (folded) return { focusedTaskId: null, focusedGroupId: folded.id }
  return {
    focusedTaskId: findSurvivor(
      previous.columns,
      focusedTaskId,
      new Set(next.columns.flat())
    ),
    focusedGroupId: null,
  }
}
