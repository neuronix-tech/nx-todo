import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useLinearTeams } from "@/features/integrations/queries/use-linear-teams"
import { useWorktreeRepositories } from "@/features/integrations/queries/use-worktree-repositories"
import { useSourceIcons } from "@/features/integrations/queries/use-source-icons"
import { useCreationStore } from "@/features/integrations/store/creation-store"
import type { Creation } from "@/features/integrations/types/app-choice"
import {
  rankCreations,
  type RankedCreations,
} from "@/features/integrations/utils/rank-creations"
import { useProjects } from "@/features/projects/queries/use-projects"

export interface CreationChoices {
  choices: Creation[]
  rankFor: (projectId: string | null | undefined) => RankedCreations
}

export function useCreationChoices(): CreationChoices {
  const isOrcaEnabled = useIsIntegrationEnabled("orca")
  const { data: repositories = [] } = useWorktreeRepositories(isOrcaEnabled)
  const { data: icons = [] } = useSourceIcons("orca", isOrcaEnabled)
  const { data: teams = [] } = useLinearTeams(useIsIntegrationEnabled("linear"))
  const { data: projects = [] } = useProjects()
  const recent = useCreationStore((state) => state.recent)
  const choices: Creation[] = [
    ...repositories.map(({ id, displayName }) => ({
      kind: "worktree" as const,
      repositoryId: id,
      place: displayName,
      icon: icons.find(({ externalId }) => externalId === id)?.icon ?? null,
      title: `New worktree in ${displayName}`,
    })),
    ...teams.map(({ key, name }) => ({
      kind: "issue" as const,
      team: key,
      place: name,
      icon: null,
      title: `New issue in ${name}`,
    })),
  ]

  function rankFor(projectId: string | null | undefined): RankedCreations {
    const project = projects.find(({ id }) => id === projectId)
    return rankCreations(choices, project?.sources ?? [], recent)
  }

  return { choices, rankFor }
}
