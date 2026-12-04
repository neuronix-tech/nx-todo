import { useState } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import { deleteProject } from "@/features/projects/services/delete-project"
import { renameProject } from "@/features/projects/services/rename-project"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { Project } from "@/types/bindings/projects"

import {
  EditableList,
  EditableListItem,
} from "@/components/data-display/editable-list"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { NameDialog } from "@/components/dialogs/name-dialog"
import { IconFolder } from "@tabler/icons-react"

export function ProjectsCard() {
  const { data: projects = [] } = useProjects()
  const [editing, setEditing] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const edited = useLastPresent(editing)
  const deleted = useLastPresent(deleting)
  const { mutate: rename, isPending } = useDesktopMutation(
    (name: string) => renameProject(edited?.id ?? "", name),
    { onSuccess: () => setEditing(null) }
  )
  const { mutate: remove } = useDesktopMutation(deleteProject, {
    onSuccess: () => setDeleting(null),
  })

  if (projects.length === 0) {
    return (
      <NoDataEmptyState
        icon={<IconFolder />}
        title="No projects yet"
        description="Create one from the project picker of any task."
      />
    )
  }

  return (
    <EditableList>
      {projects.map((project) => (
        <EditableListItem
          key={project.id}
          icon={<IconFolder />}
          name={project.name}
          itemLabel="project"
          onEdit={() => setEditing(project)}
          onDelete={() => setDeleting(project)}
        />
      ))}
      <NameDialog
        isOpen={editing !== null}
        onOpenChange={() => setEditing(null)}
        title="Rename project"
        initialName={edited?.name ?? ""}
        isPending={isPending}
        onSave={rename}
      />
      <ConfirmDialog
        isOpen={deleting !== null}
        onOpenChange={() => setDeleting(null)}
        title={`Delete “${deleted?.name}”?`}
        description="Its tasks stay, without a project."
        confirmLabel="Delete"
        onConfirm={() => deleted && remove(deleted.id)}
      />
    </EditableList>
  )
}
