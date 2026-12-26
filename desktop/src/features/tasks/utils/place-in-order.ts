import { insertBeside } from "@/features/tasks/utils/insert-beside"
import type { Neighbor } from "@/types/bindings/tasks"

export type OrderMove = "up" | "down" | "top" | "bottom"

function findNeighbor(
  order: string[],
  ids: Set<string>,
  move: OrderMove
): Neighbor | null {
  const others = order.filter((id) => !ids.has(id))
  const isUp = move === "up" || move === "top"
  const beside = {
    up: order[order.findIndex((id) => ids.has(id)) - 1],
    down: order[order.findLastIndex((id) => ids.has(id)) + 1],
    top: undefined,
    bottom: undefined,
  }[move]
  const taskId = beside ?? (isUp ? others[0] : others.at(-1))
  return taskId ? { taskId, edge: isUp ? "before" : "after" } : null
}

export function changesOrder(
  order: string[],
  ids: string[],
  neighbor: Neighbor
): boolean {
  return insertBeside(order, ids, neighbor, (id) => id).some(
    (id, index) => id !== order[index]
  )
}

export function placeInOrder(
  order: string[],
  ids: string[],
  move: OrderMove
): Neighbor | null {
  const neighbor = findNeighbor(order, new Set(ids), move)
  return neighbor && changesOrder(order, ids, neighbor) ? neighbor : null
}
