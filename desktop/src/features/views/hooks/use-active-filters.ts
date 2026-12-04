import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { SOURCES } from "@/features/views/constants/sources"
import { useViewStore } from "@/features/views/store/view-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { ViewFilters } from "@/types/bindings/views"

interface ActiveFilter {
  key: keyof ViewFilters
  label: string
  values: string[]
}

export function useActiveFilters(): ActiveFilter[] {
  const filters = useViewStore((state) => state.filters)
  const { data: statuses = [] } = useStatuses()
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()

  const active: ActiveFilter[] = [
    {
      key: "statusIds",
      label: "Status",
      values: statuses
        .filter((status) => filters.statusIds.includes(status.id))
        .map((status) => status.name),
    },
    {
      key: "priorities",
      label: "Priority",
      values: PRIORITIES.filter((priority) =>
        filters.priorities.includes(priority.value)
      ).map((priority) => priority.label),
    },
    {
      key: "due",
      label: "Due",
      values: DUE_FILTERS.filter((due) => filters.due.includes(due.value)).map(
        (due) => due.label
      ),
    },
    {
      key: "tagIds",
      label: "Tag",
      values: tags
        .filter((tag) => filters.tagIds.includes(tag.id))
        .map((tag) => tag.name),
    },
    {
      key: "sources",
      label: "Source",
      values: SOURCES.filter((source) =>
        filters.sources.includes(source.value)
      ).map((source) => source.label),
    },
    {
      key: "projectIds",
      label: "Project",
      values: projects
        .filter((project) => filters.projectIds.includes(project.id))
        .map((project) => project.name),
    },
  ]
  return active.filter((filter) => filter.values.length > 0)
}
