import { addImage } from "@/features/editor/services/add-image"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useProjects } from "@/features/projects/queries/use-projects"
import { followProjectIcon } from "@/features/projects/services/follow-project-icon"
import { setProjectIcon } from "@/features/projects/services/set-project-icon"
import { useProjectIconStore } from "@/features/projects/store/project-icon-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { ProjectIcon } from "@/types/bindings/projects"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { IconPicker } from "@/features/projects/components/forms/icon-picker"

export function ProjectIconDialog() {
  const { projectId, opening, closeIcon } = useProjectIconStore()
  const { data: projects = [] } = useProjects()
  const project = useLastPresent(projects.find(({ id }) => id === projectId))
  const id = project?.id ?? ""
  const followsIcon = project?.sources.some(
    ({ isPrimary, provider }) =>
      isPrimary && INTEGRATION_DETAILS[provider].hasProjectIcons
  )
  const { mutate: save } = useDesktopMutation((icon: ProjectIcon) =>
    setProjectIcon(id, icon)
  )
  const { mutate: upload } = useDesktopMutation(
    async ({ file, tone }: { file: File; tone: string }) =>
      setProjectIcon(id, { kind: "image", value: await addImage(file), tone })
  )
  const { mutate: follow } = useDesktopMutation(followProjectIcon)

  function closeAfter(action: () => void) {
    closeIcon()
    action()
  }

  return (
    <AppDialog
      isOpen={projectId !== null}
      onOpenChange={closeIcon}
      title={`Icon of ${project?.name}`}
      size="sm"
    >
      {project && (
        <IconPicker
          key={opening}
          initialTone={project.icon?.tone ?? "blue"}
          hasOwnIcon={project.hasOwnIcon && followsIcon === true}
          onChoose={(icon) => closeAfter(() => save(icon))}
          onUpload={(file, tone) => closeAfter(() => upload({ file, tone }))}
          onFollow={() => closeAfter(() => follow(id))}
        />
      )}
    </AppDialog>
  )
}
