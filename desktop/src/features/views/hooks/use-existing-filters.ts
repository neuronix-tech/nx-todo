import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { ViewFilters } from "@/types/bindings/views"

function keepExisting(ids: string[], items: { id: string }[] | undefined) {
  return items ? ids.filter((id) => items.some((item) => item.id === id)) : ids
}

export function useExistingFilters() {
  const { data: statuses } = useStatuses()
  const { data: projects } = useProjects()
  const { data: tags } = useTags()

  return (filters: ViewFilters): ViewFilters => ({
    ...filters,
    statusIds: keepExisting(filters.statusIds, statuses),
    projectIds: keepExisting(filters.projectIds, projects),
    tagIds: keepExisting(filters.tagIds, tags),
  })
}
