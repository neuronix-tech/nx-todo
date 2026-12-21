import type { ListValueKind } from "@/features/automations/constants/steps"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useLinearTeams } from "@/features/integrations/queries/use-linear-teams"
import { useWorktreeRepositories } from "@/features/integrations/queries/use-worktree-repositories"
import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { PRIORITY_OPTIONS } from "@/features/tasks/constants/priority-options"
import { useAppOptions } from "@/features/tasks/hooks/reading/use-app-options"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"

import type { PickerOption } from "@/components/forms/option-list"

export function useValueOptions(): Record<ListValueKind, PickerOption[]> {
  const status = useStatusOptions()
  const project = useProjectOptions()
  const tag = useTagOptions()
  const { data: integrations = [] } = useIntegrations()
  const { data: repositories = [] } = useWorktreeRepositories(
    useIsIntegrationEnabled("orca")
  )
  const { data: teams = [] } = useLinearTeams(useIsIntegrationEnabled("linear"))
  const linear = integrations.find(
    (integration) => integration.provider === "linear"
  )

  return {
    status,
    project,
    tag,
    priority: PRIORITY_OPTIONS,
    app: useAppOptions(),
    repository: repositories.map((repository) => ({
      value: repository.id,
      label: repository.displayName,
    })),
    team: teams.map((team) => ({ value: team.key, label: team.name })),
    linearStatus: (linear?.mappings ?? []).map((mapping) => ({
      value: mapping.externalStatus,
      label: mapping.externalStatus,
    })),
  }
}
