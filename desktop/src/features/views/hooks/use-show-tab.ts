import { useCallback } from "react"
import { useNavigate } from "react-router"

import { taskListPath } from "@/features/navigation/utils/page-paths"
import { useViewStore } from "@/features/views/store/view-store"
import type { TaskTab } from "@/features/views/types/task-tab"
import { hasTabs } from "@/features/views/utils/page-tabs"

const MAIN_PAGE = "/"

export function useShowTab() {
  const navigate = useNavigate()
  const changeTab = useViewStore((state) => state.changeTab)

  return useCallback(
    (tab: TaskTab) => {
      const { pathname } = window.location
      const current = taskListPath(pathname)
      const path = hasTabs(current) ? current : MAIN_PAGE
      changeTab(path, tab)
      if (path !== pathname) void navigate(path)
    },
    [changeTab, navigate]
  )
}
