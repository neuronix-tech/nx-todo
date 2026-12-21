import { useMergeTasks } from "@/features/duplicates/hooks/use-merge-tasks"
import { keepApart } from "@/features/duplicates/services/keep-apart"
import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { PossibleDuplicate } from "@/types/bindings/duplicates"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Button } from "@/components/ui/button"
import { IconCopy } from "@tabler/icons-react"

interface DuplicateRowProps {
  duplicate: PossibleDuplicate
  task: Task
  other: Task
  showsBoth?: boolean
}

export function DuplicateRow({
  duplicate,
  task,
  other,
  showsBoth = false,
}: DuplicateRowProps) {
  const askToMerge = useMergeTasks()
  const { openTask } = useOpenTask()
  const { mutate: separate, isPending } = useDesktopMutation(keepApart)
  const names = showsBoth
    ? `${taskCode(task)} ${task.title} may be a duplicate of ${taskCode(other)} ${other.title}`
    : `This may be a duplicate of ${taskCode(other)} ${other.title}`

  return (
    <li className="flex min-h-9 items-center gap-2 rounded-md border border-dashed px-2.5 py-1 text-xs">
      <IconCopy className="size-3.5 shrink-0 text-muted-foreground" />
      <button
        type="button"
        onClick={() => openTask(other.id)}
        className="min-w-0 text-left hover:underline"
      >
        <TruncatedText text={names} />
      </button>
      <span className="shrink-0 text-muted-foreground">{duplicate.shared}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() => separate(duplicate.resourceId)}
        >
          Not a duplicate
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => askToMerge(task, other)}
        >
          Merge tasks
        </Button>
      </span>
    </li>
  )
}
