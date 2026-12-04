import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { SOURCES } from "@/features/views/constants/sources"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { toneClasses } from "@/lib/colors/tones"

import { ToneDot } from "@/components/data-display/tone-dot"
import type { PickerOption } from "@/components/forms/option-list"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import { IconFolder, IconHash, IconPencil } from "@tabler/icons-react"

interface FilterOption extends PickerOption {
  isActive: boolean
  toggle: () => void
}

export function useFilterOptions(): FilterOption[] {
  const { scope } = useTaskListPage()
  const { filters, toggleFilter } = usePageView()
  const { data: statuses = [] } = useStatuses()
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const counts = useFilterCounts()

  const hidden = [
    scope?.due && "Due",
    scope?.statusIds && "Status",
    scope?.priorities && "Priority",
    scope?.tagIds && "Tag",
    scope?.projectIds && "Project",
    scope?.sources && "Source",
  ]

  const options: FilterOption[] = [
    ...DUE_FILTERS.map((due) => ({
      value: `due-${due.value}`,
      label: due.label,
      group: "Due",
      detail: `${counts.due.get(due.value) ?? 0}`,
      icon: <DueLevelIcon level={due.level} />,
      isActive: filters.due.includes(due.value),
      toggle: () => toggleFilter("due", due.value),
    })),
    ...statuses.map((status) => ({
      value: `status-${status.id}`,
      label: status.name,
      group: "Status",
      detail: `${counts.statuses.get(status.id) ?? 0}`,
      icon: <ToneDot color={status.color} />,
      isActive: filters.statusIds.includes(status.id),
      toggle: () => toggleFilter("statusIds", status.id),
    })),
    ...PRIORITIES.map((priority) => ({
      value: `priority-${priority.value}`,
      label: priority.label,
      group: "Priority",
      detail: `${counts.priorities.get(priority.value) ?? 0}`,
      icon: <ToneDot color={priority.tone} />,
      isActive: filters.priorities.includes(priority.value),
      toggle: () => toggleFilter("priorities", priority.value),
    })),
    ...tags.map((tag) => ({
      value: `tag-${tag.id}`,
      label: tag.name,
      group: "Tag",
      detail: `${counts.tags.get(tag.id) ?? 0}`,
      icon: <IconHash className={toneClasses(tag.color).text} />,
      isActive: filters.tagIds.includes(tag.id),
      toggle: () => toggleFilter("tagIds", tag.id),
    })),
    ...projects.map((project) => ({
      value: `project-${project.id}`,
      label: project.name,
      group: "Project",
      detail: `${counts.projects.get(project.id) ?? 0}`,
      icon: <IconFolder className="text-muted-foreground" />,
      isActive: filters.projectIds.includes(project.id),
      toggle: () => toggleFilter("projectIds", project.id),
    })),
    ...SOURCES.map((source) => ({
      value: `source-${source.value}`,
      label: source.label,
      group: "Source",
      detail: `${counts.sources.get(source.value) ?? 0}`,
      icon:
        source.value === "manual" ? (
          <IconPencil className="text-muted-foreground" />
        ) : (
          <ResourceIcon provider={source.value} />
        ),
      isActive: filters.sources.includes(source.value),
      toggle: () => toggleFilter("sources", source.value),
    })),
  ]
  return options.filter(
    (option) =>
      !hidden.includes(option.group) &&
      (option.isActive || option.detail !== "0")
  )
}
