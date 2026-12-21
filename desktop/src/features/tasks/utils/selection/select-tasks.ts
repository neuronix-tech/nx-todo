import type { TaskSelection } from "@/features/tasks/types/task-selection"

export const EMPTY_SELECTION: TaskSelection = {
  selectedIds: new Set(),
  rangeIds: new Set(),
  anchorId: null,
}

export interface SelectionStep {
  selection: TaskSelection
  highlightedId: string
}

function idsBetween(order: string[], from: string, to: string): string[] {
  const start = order.indexOf(from)
  const end = order.indexOf(to)
  if (start === -1 || end === -1) return [to]
  return order.slice(Math.min(start, end), Math.max(start, end) + 1)
}

export function toggleSelected(
  { selectedIds }: TaskSelection,
  id: string
): TaskSelection {
  const next = new Set(selectedIds)
  if (!next.delete(id)) next.add(id)
  return { selectedIds: next, rangeIds: new Set(), anchorId: id }
}

export function stepSelection(
  selection: TaskSelection,
  currentId: string,
  nextId: string
): SelectionStep {
  const { selectedIds, anchorId } = selection
  if (selectedIds.size === 0) {
    return {
      selection: {
        selectedIds: new Set([currentId]),
        rangeIds: new Set(),
        anchorId: currentId,
      },
      highlightedId: currentId,
    }
  }
  if (nextId === currentId) return { selection, highlightedId: currentId }
  const next = new Set(selectedIds)
  if (selectedIds.has(nextId)) {
    next.delete(currentId)
  } else {
    next.add(currentId)
    next.add(nextId)
  }
  return {
    selection: {
      selectedIds: next,
      rangeIds: new Set(),
      anchorId: anchorId ?? currentId,
    },
    highlightedId: nextId,
  }
}

export function selectUpTo(
  { selectedIds, rangeIds, anchorId }: TaskSelection,
  order: string[],
  id: string
): TaskSelection {
  const anchor = anchorId ?? id
  const range = idsBetween(order, anchor, id)
  const kept = [...selectedIds].filter((selected) => !rangeIds.has(selected))
  return {
    selectedIds: new Set([...kept, ...range]),
    rangeIds: new Set(range),
    anchorId: anchor,
  }
}

export function selectAll(order: string[]): TaskSelection {
  return { ...EMPTY_SELECTION, selectedIds: new Set(order) }
}

export function toggleAll(
  { selectedIds }: TaskSelection,
  order: string[]
): TaskSelection {
  const isAll = order.length > 0 && order.every((id) => selectedIds.has(id))
  return isAll ? EMPTY_SELECTION : selectAll(order)
}

export function keepShown(
  selection: TaskSelection,
  order: string[]
): TaskSelection {
  const shown = new Set(order)
  const isShown = (id: string) => shown.has(id)
  if ([...selection.selectedIds].every(isShown)) return selection
  const { anchorId } = selection
  return {
    selectedIds: new Set([...selection.selectedIds].filter(isShown)),
    rangeIds: new Set([...selection.rangeIds].filter(isShown)),
    anchorId: anchorId !== null && isShown(anchorId) ? anchorId : null,
  }
}
