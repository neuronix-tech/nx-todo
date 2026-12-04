import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useLinearTeams } from "@/features/integrations/queries/use-linear-teams"
import { createTaskIssue } from "@/features/integrations/services/create-task-issue"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { OptionPicker } from "@/components/forms/option-picker"
import { Spinner } from "@/components/ui/spinner"
import { LinearIcon } from "@/features/integrations/components/icons/linear-icon"

export function IssuePicker({ taskId }: { taskId: string }) {
  const isEnabled = useIsIntegrationEnabled("linear")
  const { data: teams = [] } = useLinearTeams(isEnabled)
  const { mutate, isPending } = useDesktopMutation((teamKey: string) =>
    createTaskIssue(taskId, teamKey)
  )

  if (!isEnabled) return null

  return (
    <OptionPicker
      label="New issue"
      variant="ghost"
      placeholder="Choose a team..."
      options={teams.map((team) => ({
        value: team.key,
        label: team.name,
        icon: <LinearIcon />,
      }))}
      selected={[]}
      onChange={([teamKey]) => teamKey && mutate(teamKey)}
    >
      {isPending ? <Spinner className="size-3" /> : <LinearIcon />}
      {isPending ? "Creating..." : "New issue"}
    </OptionPicker>
  )
}
