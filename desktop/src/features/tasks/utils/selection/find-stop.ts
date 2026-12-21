import type { ListFocus } from "@/features/tasks/types/list-focus"
import type { ListGroup } from "@/features/tasks/types/list-group"

function onGroup(id: string): ListFocus {
  return { focusedGroupId: id, focusedTaskId: null }
}

function onTask(id: string): ListFocus {
  return { focusedGroupId: null, focusedTaskId: id }
}

function listStops(groups: ListGroup[]): ListFocus[] {
  return groups.flatMap(({ id, isCollapsed, taskIds }) => [
    onGroup(id),
    ...(isCollapsed ? [] : taskIds.map(onTask)),
  ])
}

function indexOfFocus(stops: ListFocus[], focus: ListFocus): number {
  return stops.findIndex(
    ({ focusedGroupId, focusedTaskId }) =>
      focusedGroupId === focus.focusedGroupId &&
      focusedTaskId === focus.focusedTaskId
  )
}

export function findStop(
  groups: ListGroup[],
  focus: ListFocus,
  step: number
): ListFocus {
  const stops = listStops(groups)
  const index = indexOfFocus(stops, focus)
  if (index === -1) {
    const first = stops[1]?.focusedTaskId ? stops[1] : stops[0]
    return first ?? focus
  }
  return stops[index + step] ?? focus
}

export function findTaskBeyond(
  groups: ListGroup[],
  groupId: string,
  step: number
): string | null {
  const stops = listStops(groups)
  const index = indexOfFocus(stops, onGroup(groupId))
  const beyond =
    step > 0 ? stops.slice(index + 1) : stops.slice(0, index).reverse()
  return (
    beyond.find(({ focusedTaskId }) => focusedTaskId !== null)?.focusedTaskId ??
    null
  )
}
