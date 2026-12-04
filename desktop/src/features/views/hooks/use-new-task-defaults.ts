import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useToday } from "@/hooks/dates/use-today"
import type { NewTask } from "@/types/bindings/tasks"

export function useNewTaskDefaults(): Partial<NewTask> {
  const { filters } = usePageView()
  const { path, project } = useTaskListPage()
  const today = useToday()
  const [statusId, ...otherStatuses] = filters.statusIds
  const [priority, ...otherPriorities] = filters.priorities
  const [projectId, ...otherProjects] = filters.projectIds

  return {
    tagIds: filters.tagIds,
    ...(statusId && otherStatuses.length === 0 && { statusId }),
    ...(priority && otherPriorities.length === 0 && { priority }),
    ...(projectId && otherProjects.length === 0 && { projectId }),
    ...(path === "/due" && { dueDate: today }),
    ...(project && { projectId: project.id }),
  }
}
