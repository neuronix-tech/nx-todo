import { useTaskText } from "@/features/tasks/queries/use-task-text"
import { useDebouncedValue } from "@/hooks/data/use-debounced-value"

import { MarkdownText } from "@/features/editor/components/markdown-text"

const SETTLE_MS = 120

export function QuickViewText({ taskId }: { taskId: string }) {
  const settledId = useDebouncedValue(taskId, SETTLE_MS)
  const { data: text } = useTaskText(settledId)

  if (settledId !== taskId || !text) return null

  return text.description.trim() ? (
    <div className="border-t pt-3">
      <MarkdownText taskId={taskId} text={text.description} />
    </div>
  ) : (
    <p className="border-t pt-3 text-xs text-muted-foreground">
      This task has no description.
    </p>
  )
}
