import { useProjects } from "@/features/projects/queries/use-projects"
import { linkSource } from "@/features/projects/services/link-source"
import { restoreProjects } from "@/features/projects/services/restore-projects"
import { setPrimarySource } from "@/features/projects/services/set-primary-source"
import { unlinkSource } from "@/features/projects/services/unlink-source"
import { describeSource } from "@/features/projects/utils/describe-source"
import { findSourceOwner } from "@/features/projects/utils/find-source-owner"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Project, ProjectSource } from "@/types/bindings/projects"

import { successToast } from "@/components/feedback/form-toast"

interface SourceChange {
  before: Project[]
  message: string
  detail: string
  save: () => Promise<void>
}

export function useChangeSources() {
  const { data: projects = [] } = useProjects()
  const remember = useUndoStore((state) => state.remember)
  const { mutate } = useDesktopMutation(({ save }: SourceChange) => save(), {
    onSuccess: (_, { before, message, detail }) => {
      const revert = () => restoreProjects(before)
      remember({ title: detail, revert })
      successToast(message, detail, {
        label: "Undo",
        onClick: () => void revert(),
      })
    },
  })

  function link(project: Project, source: ProjectSource) {
    const owner = findSourceOwner(projects, source)
    mutate({
      before: owner ? [owner, project] : [project],
      message: `Source added to ${project.name}.`,
      detail: `${source.name} (${describeSource(source)})`,
      save: () => linkSource(project.id, source),
    })
  }

  function unlink(project: Project, source: ProjectSource) {
    mutate({
      before: [project],
      message: `Source removed from ${project.name}.`,
      detail: `${source.name} (${describeSource(source)})`,
      save: () => unlinkSource(source),
    })
  }

  function choosePrimary(project: Project, source: ProjectSource | null) {
    mutate({
      before: [project],
      message: source
        ? "Primary source chosen."
        : `${project.name} has no primary source.`,
      detail: source
        ? `${project.name} follows ${source.name} in ${describeSource(source)}.`
        : "It keeps its name and icon.",
      save: () => setPrimarySource(project.id, source),
    })
  }

  return { link, unlink, choosePrimary }
}
