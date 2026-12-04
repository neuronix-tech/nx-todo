import { useViewStore } from "@/features/views/store/view-store"
import type { NewTask } from "@/types/bindings/tasks"

export function useNewTaskDefaults(): Partial<NewTask> {
  const filters = useViewStore((state) => state.filters)
  const [statusId, ...otherStatuses] = filters.statusIds
  const [priority, ...otherPriorities] = filters.priorities
  const [projectId, ...otherProjects] = filters.projectIds

  return {
    tagIds: filters.tagIds,
    ...(statusId && otherStatuses.length === 0 && { statusId }),
    ...(priority && otherPriorities.length === 0 && { priority }),
    ...(projectId && otherProjects.length === 0 && { projectId }),
  }
}
