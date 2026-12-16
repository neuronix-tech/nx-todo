import { useAttachChoice } from "@/features/integrations/hooks/use-attach-choice"
import { useCreationChoices } from "@/features/integrations/hooks/use-creation-choices"
import type { Creation } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
import type { Task } from "@/types/bindings/tasks"

import { CreationIcon } from "@/features/integrations/components/badges/creation-icon"
import { OptionPicker } from "@/components/forms/option-picker"
import { Spinner } from "@/components/ui/spinner"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

const KINDS = {
  worktree: {
    provider: "orca",
    label: "New worktree",
    placeholder: "Choose a repository...",
  },
  issue: {
    provider: "linear",
    label: "New issue",
    placeholder: "Choose a team...",
  },
} as const

interface CreationPickerProps {
  task: Task
  kind: Creation["kind"]
}

export function CreationPicker({ task, kind }: CreationPickerProps) {
  const { provider, label, placeholder } = KINDS[kind]
  const { rankFor } = useCreationChoices()
  const { mutate: attach, isPending } = useAttachChoice()
  const choices = rankFor(task.projectId).ranked.filter(
    (choice) => choice.kind === kind
  )

  function create(id: string | undefined) {
    const choice = choices.find((one) => attachedChoice(one).id === id)
    if (choice) attach({ taskId: task.id, choice })
  }

  if (choices.length === 0) return null

  return (
    <OptionPicker
      label={label}
      variant="ghost"
      placeholder={placeholder}
      options={choices.map((choice) => ({
        value: attachedChoice(choice).id,
        label: choice.place,
        icon: <CreationIcon choice={choice} />,
      }))}
      selected={[]}
      onChange={([id]) => create(id)}
    >
      {isPending ? (
        <Spinner className="size-3" />
      ) : (
        <ResourceIcon provider={provider} />
      )}
      {isPending ? "Creating..." : label}
    </OptionPicker>
  )
}
