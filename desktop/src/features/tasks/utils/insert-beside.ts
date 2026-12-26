import type { Neighbor } from "@/types/bindings/tasks"

export function insertBeside<Item>(
  items: Item[],
  moved: Item[],
  neighbor: Neighbor,
  readId: (item: Item) => string
): Item[] {
  const movedIds = new Set(moved.map(readId))
  const others = items.filter((item) => !movedIds.has(readId(item)))
  const index = others.findIndex((item) => readId(item) === neighbor.taskId)
  if (index === -1) return items
  const place = neighbor.edge === "before" ? index : index + 1
  return [...others.slice(0, place), ...moved, ...others.slice(place)]
}
