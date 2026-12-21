export type OrderMove = "up" | "down" | "top" | "bottom"

function findNext(
  column: string[],
  ids: Set<string>,
  move: OrderMove
): string | null {
  const firstOther = column.find((id) => !ids.has(id)) ?? null
  if (move === "top") return firstOther
  if (move === "bottom") return null
  const first = column.findIndex((id) => ids.has(id))
  const last = column.findLastIndex((id) => ids.has(id))
  if (move === "up") return column[first - 1] ?? firstOther
  return column[last + 2] ?? null
}

export function changesOrder(
  column: string[],
  ids: string[],
  nextTaskId: string | null
): boolean {
  const moved = new Set(ids)
  const others = column.filter((id) => !moved.has(id))
  const found = nextTaskId === null ? -1 : others.indexOf(nextTaskId)
  const index = found === -1 ? others.length : found
  const order = [...others.slice(0, index), ...ids, ...others.slice(index)]
  return order.some((id, position) => id !== column[position])
}

export function placeInOrder(
  column: string[],
  ids: string[],
  move: OrderMove
): { nextTaskId: string | null } | null {
  const nextTaskId = findNext(column, new Set(ids), move)
  return changesOrder(column, ids, nextTaskId) ? { nextTaskId } : null
}
