import { useProjects } from "@/features/projects/queries/use-projects"
import { linkSource } from "@/features/projects/services/link-source"
import { restoreProjects } from "@/features/projects/services/restore-projects"
import { setPrimarySource } from "@/features/projects/services/set-primary-source"
import { unlinkSource } from "@/features/projects/services/unlink-source"
import { describeSource } from "@/features/projects/utils/describe-source"
import { findSourceOwner } from "@/features/projects/utils/find-source-owner"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { pairedEntry } from "@/features/tasks/utils/paired-entry"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Project, ProjectSource } from "@/types/bindings/projects"

interface SourceChange {
  before: Project[]
  message: string
  detail: string
  save: () => Promise<void>
}

export function useChangeSources() {
  const { data: projects = [] } = useProjects()
  const { mutate } = useDesktopMutation(({ save }: SourceChange) => save(), {
    onSuccess: (_, { before, message, detail, save }) => {
      offerUndo(
        message,
        pairedEntry(detail, () => restoreProjects(before), save)
      )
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
        ? `Name and icon from ${describeSource(source)}.`
        : "Name and icon set by you.",
      detail: project.name,
      save: () => setPrimarySource(project.id, source),
    })
  }

  return { link, unlink, choosePrimary }
}
