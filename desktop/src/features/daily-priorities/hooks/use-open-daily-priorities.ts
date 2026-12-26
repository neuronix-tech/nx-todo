import { useCallback } from "react"
import { useNavigate } from "react-router"

import { DAILY_PRIORITIES } from "@/features/daily-priorities/constants/daily-priorities"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { usePageSearchStore } from "@/features/views/store/page-search-store"
import { useViewStore } from "@/features/views/store/view-store"

const { path } = DAILY_PRIORITIES

export function useOpenDailyPriorities() {
  const navigate = useNavigate()

  return useCallback(() => {
    const { pages, changePage, expandGroups } = useViewStore.getState()
    const config = pages[path]
    if (config) changePage(path, { ...config, filters: EMPTY_FILTERS })
    expandGroups(path)
    usePageSearchStore.getState().setSearch(path, "")
    useQuickViewStore.getState().close()
    void navigate(path)
  }, [navigate])
}
