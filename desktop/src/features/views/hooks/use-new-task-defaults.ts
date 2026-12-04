import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageView } from "@/features/views/hooks/use-page-view"
import type { NewTask } from "@/types/bindings/tasks"

export function useNewTaskDefaults(): Partial<NewTask> {
  const { filters } = usePageView()
  const { project } = useTaskListPage()
  const [statusId, ...otherStatuses] = filters.statusIds
  const [priority, ...otherPriorities] = filters.priorities
  const [projectId, ...otherProjects] = filters.projectIds

  return {
    tagIds: filters.tagIds,
    ...(statusId && otherStatuses.length === 0 && { statusId }),
    ...(priority && otherPriorities.length === 0 && { priority }),
    ...(projectId && otherProjects.length === 0 && { projectId }),
    ...(project && { projectId: project.id }),
  }
}
