import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import type { TableSort } from "@/features/tasks/types/table-sort"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useViewStore } from "@/features/views/store/view-store"

export function useTableSort() {
  const { path } = useTaskListPage()
  const key = useViewKey()
  const sort = useViewStore(
    ({ tableSorts }) => tableSorts[key] ?? tableSorts[path] ?? null
  )
  const changeTableSort = useViewStore((state) => state.changeTableSort)

  return {
    sort,
    changeSort: (next: TableSort | null) => changeTableSort(key, next),
  }
}
