import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { useProjects } from "@/features/projects/queries/use-projects"
import { createProjectFromSource } from "@/features/projects/services/create-project-from-source"
import { linkSource } from "@/features/projects/services/link-source"
import { unlinkSource } from "@/features/projects/services/unlink-source"
import { findSourceOwner } from "@/features/projects/utils/find-source-owner"
import { isSameProject } from "@/features/projects/utils/is-same-project"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { ItemGroup } from "@/types/bindings/integrations"

import type { PickerOption } from "@/components/forms/option-list"
import { OptionPicker } from "@/components/forms/option-picker"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { IconFolder, IconFolderOff, IconFolderPlus } from "@tabler/icons-react"

const NEW_PROJECT = "new"
const NO_PROJECT = "none"

export function GroupProject({ group }: { group: ItemGroup }) {
  const { name, source } = group
  const { data: projects = [] } = useProjects()
  const projectOptions = useProjectOptions()
  const owner = findSourceOwner(projects, source)
  const suggested = projects.find((project) => isSameProject(project, source))
  const { mutate: save } = useDesktopMutation(async (value: string) => {
    if (value === NO_PROJECT) await unlinkSource(source)
    else if (value === NEW_PROJECT) await createProjectFromSource(source)
    else await linkSource(value, source)
  })

  const newProject: PickerOption = {
    value: NEW_PROJECT,
    label: `New project “${name}”`,
    icon: <IconFolderPlus />,
  }
  const noProject: PickerOption = {
    value: NO_PROJECT,
    label: "No project",
    icon: <IconFolderOff />,
  }
  const options = [
    ...projectOptions.filter(({ value }) => value === suggested?.id),
    ...(projects.some((project) => project.name === name) ? [] : [newProject]),
    ...(owner ? [noProject] : []),
    ...projectOptions.filter(({ value }) => value !== suggested?.id),
  ]

  function handleChange([value]: string[]) {
    if (value && value !== owner?.id) save(value)
  }

  return (
    <OptionPicker
      label={`Project for the tasks of ${name}`}
      placeholder="Choose a project..."
      variant="ghost"
      className={owner ? undefined : "text-muted-foreground"}
      options={options}
      selected={owner ? [owner.id] : []}
      onChange={handleChange}
    >
      {owner ? <ProjectIcon icon={owner.icon} /> : <IconFolder />}
      <span className="truncate">{owner?.name ?? "No project"}</span>
    </OptionPicker>
  )
}
