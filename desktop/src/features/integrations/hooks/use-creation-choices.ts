import { useLinearTeams } from "@/features/integrations/queries/use-linear-teams"
import { useWorktreeRepositories } from "@/features/integrations/queries/use-worktree-repositories"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import type { Provider } from "@/types/bindings/integrations"

export function useCreationChoices(provider: Provider): AppChoice[] {
  const { data: repositories = [] } = useWorktreeRepositories(
    provider === "orca"
  )
  const { data: teams = [] } = useLinearTeams(provider === "linear")

  if (provider === "orca") {
    return repositories.map(({ id, displayName }) => ({
      kind: "worktree",
      repositoryId: id,
      title: `New worktree in ${displayName}`,
    }))
  }
  if (provider === "linear") {
    return teams.map(({ key, name }) => ({
      kind: "issue",
      team: key,
      title: `New issue in ${name}`,
    }))
  }
  return []
}
