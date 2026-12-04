import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { cn } from "@/lib/utils"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { LateCount } from "@/features/tasks/components/badges/late-count"
import { BoardCard } from "@/features/tasks/components/board/board-card"
import { IconPlus } from "@tabler/icons-react"

interface BoardColumnProps {
  status: Status
  tasks: Task[]
}

export function BoardColumn({ status, tasks }: BoardColumnProps) {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const { setNodeRef, isOver } = useDroppable({ id: status.id })
  const isDone = isFinished(status)

  return (
    <section
      aria-label={status.name}
      className="flex h-full min-w-56 flex-1 flex-col"
    >
      <header className="flex h-9 shrink-0 items-center gap-2 px-1.5">
        <ToneDot color={status.color} />
        <TruncatedText text={status.name} className="text-xs font-medium" />
        <span className="text-xs text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        {!isDone && <LateCount tasks={tasks} />}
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
      <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            "no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto rounded-lg p-0.5 pb-8 transition-colors",
            isOver && "bg-muted/40"
          )}
        >
          {tasks.map((task) => (
            <BoardCard key={task.id} task={task} isDone={isDone} />
          ))}
        </div>
      </SortableContext>
    </section>
  )
}
