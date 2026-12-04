import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import type { TaskColumn } from "@/features/tasks/types/task-column"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

const LAST = "￿"

export function useTaskColumns(): TaskColumn[] {
  const { data: statuses = [] } = useStatuses()
  const { data: projects = [] } = useProjects()
  const { data: tags = [] } = useTags()

  return [
    {
      id: "title",
      label: "Task",
      className: "w-full min-w-64 max-w-0 pl-4",
      sortValue: (task) => task.title.toLowerCase(),
    },
    {
      id: "status",
      label: "Status",
      className: "w-36 min-w-36",
      field: "status",
      sortValue: (task) =>
        statuses.findIndex((status) => status.id === task.statusId),
    },
    {
      id: "priority",
      label: "Priority",
      className: "w-28 min-w-28",
      field: "priority",
      sortValue: (task) =>
        PRIORITIES.findIndex((priority) => priority.value === task.priority),
    },
    {
      id: "project",
      label: "Project",
      className: "w-36 min-w-36 max-[1150px]:hidden",
      field: "project",
      sortValue: (task) =>
        projects
          .find((project) => project.id === task.projectId)
          ?.name.toLowerCase() ?? LAST,
    },
    {
      id: "tags",
      label: "Tags",
      className: "w-40 min-w-40 max-[1150px]:hidden",
      field: "tags",
      sortValue: (task) =>
        tags.find((tag) => task.tagIds.includes(tag.id))?.name.toLowerCase() ??
        LAST,
    },
    {
      id: "dueDate",
      label: "Due",
      className: "w-28 min-w-28",
      field: "dueDate",
      sortValue: (task) => task.dueDate ?? LAST,
    },
  ]
}
