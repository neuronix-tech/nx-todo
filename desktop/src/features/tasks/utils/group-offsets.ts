import {
  GROUP_HEADER_HEIGHT,
  OLDER_ROW_HEIGHT,
  ROW_HEIGHT,
} from "@/features/tasks/constants/row-sizes"
import type { TaskGroup } from "@/features/tasks/types/task-group"

function groupHeight({ tasks, olderCount, isCollapsed }: TaskGroup): number {
  if (isCollapsed) return GROUP_HEADER_HEIGHT
  const older = olderCount > 0 ? OLDER_ROW_HEIGHT : 0
  return GROUP_HEADER_HEIGHT + tasks.length * ROW_HEIGHT + older
}

export function groupOffsets(groups: TaskGroup[], start: number): number[] {
  let next = start
  return groups.map((group) => {
    const offset = next
    next += groupHeight(group)
    return offset
  })
}
