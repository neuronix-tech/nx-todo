import type { TableSort } from "@/features/tasks/types/table-sort"

export function nextTableSort(
  sort: TableSort | null,
  columnId: string
): TableSort | null {
  if (sort?.columnId !== columnId) {
    return { columnId, direction: "ascending" }
  }
  return sort.direction === "ascending"
    ? { columnId, direction: "descending" }
    : null
}
