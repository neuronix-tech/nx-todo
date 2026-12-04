import { useProjects } from "@/features/projects/queries/use-projects"

import type { PickerOption } from "@/components/forms/option-list"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"

export function useProjectOptions(): PickerOption[] {
  const { data: projects = [] } = useProjects()
  return projects.map((project) => ({
    value: project.id,
    label: project.name,
    icon: <ProjectIcon icon={project.icon} />,
  }))
}
