import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { isInTab } from "@/features/views/utils/page-tabs"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { Status } from "@/types/bindings/workflow"

export function usePageStatuses(): Status[] | undefined {
  const { scope } = useTaskListPage()
  const { tab } = usePageTab()
  const { data: statuses } = useStatuses()

  return useMemo(
    () =>
      statuses?.filter(
        ({ id, category }) =>
          isInTab(category, tab) &&
          (scope?.statusIds === undefined || scope.statusIds.includes(id))
      ),
    [statuses, scope, tab]
  )
}
