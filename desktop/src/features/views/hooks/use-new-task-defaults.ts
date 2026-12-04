import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useToday } from "@/hooks/dates/use-today"
import type { NewTask } from "@/types/bindings/tasks"

function onlyOne<Value>(values: Value[]): Value | undefined {
  return values.length === 1 ? values[0] : undefined
}

export function useNewTaskDefaults(): Partial<NewTask> {
  const { scope } = useTaskListPage()
  const { filters } = usePageView()
  const today = useToday()
  const statusId = onlyOne(scope?.statusIds ?? filters.statusIds)
  const priority = onlyOne(scope?.priorities ?? filters.priorities)
  const projectId = onlyOne(scope?.projectIds ?? filters.projectIds)

  return {
    tagIds: [...(scope?.tagIds ?? []), ...filters.tagIds],
    ...(scope?.due?.includes("today") && { dueDate: today }),
    ...(statusId && { statusId }),
    ...(priority && { priority }),
    ...(projectId && { projectId }),
  }
}
