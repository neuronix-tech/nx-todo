import { deleteProject } from "@/features/projects/services/delete-project"
import { useDeleteProjectStore } from "@/features/projects/store/delete-project-store"
import { describeSource } from "@/features/projects/utils/describe-source"
import { sourceKey } from "@/features/projects/utils/source-key"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { Consequence } from "@/store/confirm/confirm-store"
import type { Project } from "@/types/bindings/projects"

import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

function listConsequences({ sources }: Project): Consequence[] {
  return sources.map((source) => ({
    id: sourceKey(source),
    icon: <ResourceIcon provider={source.provider} />,
    title: `${source.name} · ${describeSource(source)}`,
    text: "Its tasks stay, and its new items keep arriving without a project.",
  }))
}

export function DeleteProjectDialog() {
  const { project, close } = useDeleteProjectStore()
  const shown = useLastPresent(project)
  const { mutate: remove } = useDesktopMutation(deleteProject, {
    onSuccess: close,
  })

  if (!shown) return null

  const hasSources = shown.sources.length > 0
  const description = hasSources
    ? "Its tasks won't be deleted. They will have no project. To keep its tasks and sources together, merge it into another project instead."
    : "Its tasks won't be deleted. They will have no project."

  return (
    <ConfirmDialog
      isOpen={project !== null}
      onOpenChange={close}
      title={`Delete the project “${shown.name}”?`}
      description={description}
      consequences={listConsequences(shown)}
      confirmLabel="Delete project"
      onConfirm={() => remove(shown.id)}
    />
  )
}
