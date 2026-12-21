import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useViewStore } from "@/features/views/store/view-store"
import type { TaskTab } from "@/features/views/types/task-tab"
import { pageTab } from "@/features/views/utils/page-tabs"

export function usePageTab() {
  const { path } = useTaskListPage()
  const tab = useViewStore((state) => pageTab(path, state.tabs))
  const changeTab = useViewStore((state) => state.changeTab)

  return { tab, setTab: (next: TaskTab) => changeTab(path, next) }
}
