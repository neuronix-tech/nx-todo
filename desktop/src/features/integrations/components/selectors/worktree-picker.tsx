import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useWorktreeRepositories } from "@/features/integrations/queries/use-worktree-repositories"
import { createTaskWorktree } from "@/features/integrations/services/create-task-worktree"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { OptionPicker } from "@/components/forms/option-picker"
import { Spinner } from "@/components/ui/spinner"
import { OrcaIcon } from "@/features/integrations/components/icons/orca-icon"

export function WorktreePicker({ taskId }: { taskId: string }) {
  const isEnabled = useIsIntegrationEnabled("orca")
  const { data: repositories = [] } = useWorktreeRepositories(isEnabled)
  const { mutate, isPending } = useDesktopMutation((repositoryId: string) =>
    createTaskWorktree(taskId, repositoryId)
  )

  if (!isEnabled) return null

  return (
    <OptionPicker
      label="New worktree"
      variant="ghost"
      placeholder="Choose a repository..."
      options={repositories.map((repository) => ({
        value: repository.id,
        label: repository.displayName,
        icon: <OrcaIcon />,
      }))}
      selected={[]}
      onChange={([repositoryId]) => repositoryId && mutate(repositoryId)}
    >
      {isPending ? <Spinner className="size-3" /> : <OrcaIcon />}
      {isPending ? "Creating..." : "New worktree"}
    </OptionPicker>
  )
}
