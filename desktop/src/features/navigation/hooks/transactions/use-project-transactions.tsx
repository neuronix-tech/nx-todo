import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useChangeSources } from "@/features/projects/hooks/use-change-sources"
import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useDeleteProjectStore } from "@/features/projects/store/delete-project-store"
import { useProjectIconStore } from "@/features/projects/store/project-icon-store"
import { useProjectSourcesStore } from "@/features/projects/store/project-sources-store"
import { describeSource } from "@/features/projects/utils/describe-source"
import { sourceKey } from "@/features/projects/utils/source-key"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import {
  IconPalette,
  IconPlugConnected,
  IconPlugOff,
  IconStar,
  IconStarOff,
  IconTrash,
} from "@tabler/icons-react"

const AREA = "Projects"

export function useProjectTransactions(): GlobalTransaction[] {
  const { data: projects = [] } = useProjects()
  const projectOptions = useProjectOptions()
  const openIcon = useProjectIconStore((state) => state.openIcon)
  const openSources = useProjectSourcesStore((state) => state.openSources)
  const askToDelete = useDeleteProjectStore((state) => state.askToDelete)
  const { unlink, choosePrimary } = useChangeSources()
  const linked = projects.flatMap((project) =>
    project.sources.map((source) => ({ project, source }))
  )
  const followers = projects.filter(({ sources }) =>
    sources.some(({ isPrimary }) => isPrimary)
  )

  function findLinked(key: string) {
    return linked.find(({ source }) => sourceKey(source) === key)
  }

  return [
    {
      code: "PR02",
      title: "Change the icon of a project",
      area: AREA,
      icon: <IconPalette />,
      ask: { placeholder: "Choose a project...", options: projectOptions },
      run: openIcon,
    },
    {
      code: "PR03",
      title: "Add a source to a project",
      area: AREA,
      keywords: "link connect assign sync repository team",
      icon: <IconPlugConnected />,
      ask: { placeholder: "Choose a project...", options: projectOptions },
      run: openSources,
    },
    {
      code: "PR04",
      title: "Remove a source from a project",
      area: AREA,
      keywords: "unlink disconnect unassign repository team",
      icon: <IconPlugOff />,
      ask: {
        placeholder: "Choose the source to remove...",
        options: linked.map(({ project, source }) => ({
          value: sourceKey(source),
          label: source.name,
          detail: `${describeSource(source)} · in ${project.name}`,
          icon: <ResourceIcon provider={source.provider} />,
        })),
      },
      run: (key) => {
        const found = findLinked(key)
        if (found) unlink(found.project, found.source)
      },
    },
    {
      code: "PR05",
      title: "Choose where a project gets its name and icon",
      area: AREA,
      keywords: "primary source follow sync logo",
      icon: <IconStar />,
      ask: {
        placeholder: "Choose a project and where they come from...",
        options: [
          ...linked
            .filter(({ source }) => !source.isPrimary)
            .map(({ project, source }) => ({
              value: sourceKey(source),
              label: `${project.name}: from ${source.name}`,
              detail: describeSource(source),
              icon: <ResourceIcon provider={source.provider} />,
            })),
          ...followers.map(({ id, name }) => ({
            value: id,
            label: `${name}: set by me`,
            icon: <IconStarOff />,
          })),
        ],
      },
      run: (key) => {
        const found = findLinked(key)
        const follower = followers.find(({ id }) => id === key)
        if (found) choosePrimary(found.project, found.source)
        else if (follower) choosePrimary(follower, null)
      },
    },
    {
      code: "PR06",
      title: "Delete a project",
      area: AREA,
      keywords: "remove",
      icon: <IconTrash />,
      ask: { placeholder: "Choose a project...", options: projectOptions },
      run: (id) => {
        const project = projects.find((current) => current.id === id)
        if (project) askToDelete(project)
      },
    },
  ]
}
