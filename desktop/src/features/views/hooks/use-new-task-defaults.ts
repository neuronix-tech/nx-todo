import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { firstStatus } from "@/features/workflow/utils/first-status"
import { useToday } from "@/hooks/dates/use-today"
import type { NewTask } from "@/types/bindings/tasks"

function onlyOne<Value>(values: Value[]): Value | undefined {
  return values.length === 1 ? values[0] : undefined
}

export function useNewTaskDefaults(): Partial<NewTask> {
  const { scope, isDailyPriorities } = useTaskListPage()
  const { filters } = usePageView()
  const { tab } = usePageTab()
  const { data: statuses = [] } = useStatuses()
  const today = useToday()
  const statusId =
    onlyOne(scope?.statusIds ?? filters.statusIds) ??
    (tab === "backlog" ? firstStatus(statuses, "backlog")?.id : undefined)
  const priority = onlyOne(scope?.priorities ?? filters.priorities)
  const projectId = onlyOne(scope?.projectIds ?? filters.projectIds)

  return {
    tagIds: [...(scope?.tagIds ?? []), ...filters.tagIds],
    ...((isDailyPriorities || scope?.due?.includes("today")) && {
      dueDate: today,
    }),
    ...(statusId && { statusId }),
    ...(priority && { priority }),
    ...(projectId && { projectId }),
  }
}
