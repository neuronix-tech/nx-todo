import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { useAppOptions } from "@/features/tasks/hooks/reading/use-app-options"
import { MERGED_WORK } from "@/features/tasks/constants/merged-work"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { toneClasses } from "@/lib/colors/tones"
import type { ViewFilters } from "@/types/bindings/views"

import { ToneDot } from "@/components/data-display/tone-dot"
import type { PickerOption } from "@/components/forms/option-list"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import { IconGitMerge, IconHash } from "@tabler/icons-react"

export interface FilterChoice extends PickerOption {
  key: keyof ViewFilters
  page: string
}

export function useFilterChoices(): FilterChoice[] {
  const { data: statuses = [] } = useStatuses()
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const apps = useAppOptions()

  return [
    ...DUE_FILTERS.map(({ value, label, level }) => ({
      key: "due" as const,
      group: "Due",
      page: "due",
      value,
      label,
      icon: <DueLevelIcon level={level} />,
    })),
    ...statuses.map((status) => ({
      key: "statusIds" as const,
      group: "Status",
      page: "status",
      value: status.id,
      label: status.name,
      icon: <StatusIcon status={status} />,
    })),
    {
      key: "work" as const,
      group: "Work",
      page: "work",
      value: "finished",
      label: MERGED_WORK,
      icon: <IconGitMerge className={toneClasses("violet").text} />,
    },
    ...PRIORITIES.map(({ value, label, tone }) => ({
      key: "priorities" as const,
      group: "Priority",
      page: "priority",
      value,
      label,
      icon: <ToneDot color={tone} />,
    })),
    ...tags.map(({ id, name, color }) => ({
      key: "tagIds" as const,
      group: "Tag",
      page: "tags",
      value: id,
      label: name,
      icon: <IconHash className={toneClasses(color).text} />,
    })),
    ...projects.map(({ id, name, icon }) => ({
      key: "projectIds" as const,
      group: "Project",
      page: "projects",
      value: id,
      label: name,
      icon: <ProjectIcon icon={icon} />,
    })),
    ...apps.map((app) => ({
      ...app,
      key: "apps" as const,
      group: "App",
      page: "apps",
    })),
  ]
}
