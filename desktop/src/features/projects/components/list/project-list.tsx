import { useState } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import { deleteProject } from "@/features/projects/services/delete-project"
import { renameProject } from "@/features/projects/services/rename-project"
import { useProjectIconStore } from "@/features/projects/store/project-icon-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { Project } from "@/types/bindings/projects"

import {
  EditableList,
  EditableListItem,
} from "@/components/data-display/editable-list"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { AppDialog } from "@/components/dialogs/app-dialog"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { NameDialog } from "@/components/dialogs/name-dialog"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { MergeProjectForm } from "@/features/projects/components/forms/merge-project-form"
import { ProjectCounts } from "@/features/projects/components/list/project-counts"
import { ProjectSourcesButton } from "@/features/projects/components/list/project-sources-button"
import { IconFolder } from "@tabler/icons-react"

interface ProjectListProps {
  matches: (text: string) => boolean
}

export function ProjectList({ matches }: ProjectListProps) {
  const { data: projects = [] } = useProjects()
  const openIcon = useProjectIconStore((state) => state.openIcon)
  const [editing, setEditing] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const [merging, setMerging] = useState<Project | null>(null)
  const merged = useLastPresent(merging)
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
        description="Create a project to group related tasks."
      />
    )
  }

  return (
    <EditableList>
      {projects
        .filter(({ name }) => matches(name))
        .map((project) => (
          <EditableListItem
            key={project.id}
            icon={
              <Hint label="Change icon">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Icon of ${project.name}`}
                  onClick={() => openIcon(project.id)}
                >
                  <ProjectIcon icon={project.icon} className="size-4" />
                </Button>
              </Hint>
            }
            name={project.name}
            href={`/projects/${project.id}`}
            detail={
              <>
                <ProjectSourcesButton project={project} />
                <ProjectCounts projectId={project.id} />
              </>
            }
            itemLabel="project"
            onMerge={
              projects.length > 1 ? () => setMerging(project) : undefined
            }
            onRename={() => setEditing(project)}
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
      <AppDialog
        isOpen={merging !== null}
        onOpenChange={() => setMerging(null)}
        title={`Merge the project “${merged?.name}”`}
        description="Its tasks and sources will move to the project you choose, and this project will be deleted. You can't undo this."
        size="sm"
      >
        {merged && (
          <MergeProjectForm
            key={merged.id}
            project={merged}
            onClose={() => setMerging(null)}
          />
        )}
      </AppDialog>
      <ConfirmDialog
        isOpen={deleting !== null}
        onOpenChange={() => setDeleting(null)}
        title={`Delete the project “${deleted?.name}”?`}
        description="Its tasks won't be deleted. They will have no project."
        confirmLabel="Delete project"
        onConfirm={() => deleted && remove(deleted.id)}
      />
    </EditableList>
  )
}
