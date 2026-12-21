import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { DueCounts } from "@/features/tasks/components/badges/due-counts"
import { RecentFirst } from "@/features/tasks/components/groups/recent-first"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import { IconPlus } from "@tabler/icons-react"

interface BoardColumnHeaderProps {
  group: TaskGroup
}

export function BoardColumnHeader({ group }: BoardColumnHeaderProps) {
  const { status, tasks, isRecentFirst } = group
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()

  return (
    <header className="flex h-9 shrink-0 items-center gap-2 px-1.5">
      <StatusIcon status={status} />
      <TruncatedText text={status.name} className="text-xs font-medium" />
      <span className="text-xs text-muted-foreground tabular-nums">
        {tasks.length}
      </span>
      {isRecentFirst && tasks.length > 0 && <RecentFirst />}
      {!isFinished(status) && <DueCounts tasks={tasks} />}
      <Hint label={`New task in ${status.name}`}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`New task in ${status.name}`}
          className="ml-auto text-muted-foreground"
          onClick={() => openCreate({ ...defaults, statusId: status.id })}
        >
          <IconPlus />
        </Button>
      </Hint>
    </header>
  )
}
