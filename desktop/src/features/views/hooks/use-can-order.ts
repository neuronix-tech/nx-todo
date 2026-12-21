import { usePageView } from "@/features/views/hooks/use-page-view"
import { useTableSort } from "@/features/views/hooks/use-table-sort"

export function useCanOrder(): boolean {
  const { layout, sort } = usePageView()
  const { sort: tableSort } = useTableSort()
  if (layout === "calendar") return false
  return sort === "manual" && (layout !== "table" || tableSort === null)
}
