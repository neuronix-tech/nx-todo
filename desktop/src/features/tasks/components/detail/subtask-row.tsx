import { deleteSubtask } from "@/features/tasks/services/delete-subtask"
import { updateSubtask } from "@/features/tasks/services/update-subtask"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useDraftValue } from "@/hooks/forms/use-draft-value"
import { cn } from "@/lib/utils"
import type { Subtask } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { IconX } from "@tabler/icons-react"

export function SubtaskRow({ subtask }: { subtask: Subtask }) {
  const { mutate: update } = useDesktopMutation(updateSubtask)
  const { mutate: remove } = useDesktopMutation(deleteSubtask)
  const title = useDraftValue(subtask.title, (value) => {
    if (value.trim()) update({ id: subtask.id, title: value })
  })

  return (
    <li className="group flex h-7 items-center gap-2 rounded-md px-1 hover:bg-muted/50">
      <Checkbox
        aria-label={subtask.title}
        checked={subtask.isDone}
        onCheckedChange={(isDone) => update({ id: subtask.id, isDone })}
      />
      <input
        aria-label="Subtask"
        value={title.value}
        onChange={(event) => title.setValue(event.target.value)}
        onBlur={title.flush}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-xs outline-none",
          subtask.isDone && "text-muted-foreground line-through"
        )}
      />
      <Hint label="Delete subtask">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Delete subtask"
          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          onClick={() => remove(subtask.id)}
        >
          <IconX />
        </Button>
      </Hint>
    </li>
  )
}
