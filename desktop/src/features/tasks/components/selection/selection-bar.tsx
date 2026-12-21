import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { usePlaceTasks } from "@/features/tasks/hooks/actions/use-place-tasks"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import {
  suggestChange,
  suggestionLabel,
} from "@/features/tasks/utils/suggest-change"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { SelectionMenu } from "@/features/tasks/components/selection/selection-menu"
import { IconX } from "@tabler/icons-react"

export function SelectionBar() {
  const selectedIds = useTaskSelectionStore((state) => state.selectedIds)
  const clear = useTaskSelectionStore((state) => state.clear)
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const { moveToCategory } = usePlaceTasks()
  const finishKeys = useShortcutLabel("openFirstLink")
  const selected = tasks.filter(({ id }) => selectedIds.has(id))

  if (selected.length === 0) return null

  const suggestion = suggestChange(selected, statuses)

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center">
      <div
        role="toolbar"
        data-slot="selection-bar"
        aria-label="Selected tasks"
        onMouseDown={keepFocus}
        className="pointer-events-auto flex h-11 animate-in items-center gap-1.5 rounded-full border bg-popover pr-1.5 pl-4 text-xs shadow-[0_6px_18px_lch(0_0_0/0.06),0_3px_9px_lch(0_0_0/0.06),0_1px_1px_lch(0_0_0/0.06)] duration-150 fade-in-0 slide-in-from-bottom-2"
      >
        <span className="pr-2 font-medium tabular-nums">
          {selected.length} selected
        </span>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => moveToCategory(selected, suggestion)}
        >
          {suggestionLabel(suggestion, statuses)}
          {suggestion === "markDone" && <Kbd>{finishKeys}</Kbd>}
        </Button>
        <SelectionMenu tasks={selected} />
        <Hint label="Clear the selection" shortcut="Esc">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear the selection"
            className="rounded-full"
            onClick={clear}
          >
            <IconX />
          </Button>
        </Hint>
      </div>
    </div>
  )
}
