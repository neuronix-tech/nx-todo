import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useViewStore } from "@/features/views/store/view-store"
import { viewKey } from "@/features/views/utils/view-key"

export function useViewKey(): string {
  const { path } = useTaskListPage()
  return useViewStore((state) => viewKey(path, state.tabs))
}
