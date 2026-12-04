import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageSearchStore } from "@/features/views/store/page-search-store"

export function useTaskSearch() {
  const { path } = useTaskListPage()
  const value = usePageSearchStore((state) => state.searches[path] ?? "")
  const setSearch = usePageSearchStore((state) => state.setSearch)

  return {
    placeholder: "Search tasks...",
    value,
    onChange: (search: string) => setSearch(path, search),
  }
}
