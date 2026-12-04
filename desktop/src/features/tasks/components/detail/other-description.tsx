import { useChangeText } from "@/features/tasks/queries/use-change-text"
import type { LinkedDescription, Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"

interface OtherDescriptionProps {
  task: Task
  other: LinkedDescription
}

export function OtherDescription({ task, other }: OtherDescriptionProps) {
  const { mutate, isPending } = useChangeText(task, "description")

  return (
    <div className="flex items-center justify-between gap-5 rounded-md bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
      <span className="min-w-0">
        {other.linkTitle} has a different description.
      </span>
      <Button
        variant="ghost"
        size="sm"
        isLoading={isPending}
        onClick={() => mutate(other.description)}
      >
        Use it
      </Button>
    </div>
  )
}
