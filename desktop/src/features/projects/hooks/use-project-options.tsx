import { useProjects } from "@/features/projects/queries/use-projects"

import type { PickerOption } from "@/components/forms/option-list"
import { IconFolder } from "@tabler/icons-react"

export function useProjectOptions(): PickerOption[] {
  const { data: projects = [] } = useProjects()
  return projects.map((project) => ({
    value: project.id,
    label: project.name,
    icon: <IconFolder />,
  }))
}
