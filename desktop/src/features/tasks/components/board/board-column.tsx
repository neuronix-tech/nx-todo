import { useDroppable } from "@dnd-kit/core"
import {
  rectSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { keepOrder } from "@/features/tasks/utils/keep-order"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { cn } from "@/lib/utils"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { DueCounts } from "@/features/tasks/components/badges/due-counts"
import { BoardCard } from "@/features/tasks/components/board/board-card"
import { IconPlus } from "@tabler/icons-react"

interface BoardColumnProps {
  status: Status
  tasks: Task[]
  isAlone: boolean
  isTarget: boolean
}

export function BoardColumn({
  status,
  tasks,
  isAlone,
  isTarget,
}: BoardColumnProps) {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const { setNodeRef } = useDroppable({ id: status.id })
  const isDone = isFinished(status)
  const { sort } = usePageView()
  const ordered = isAlone ? rectSortingStrategy : verticalListSortingStrategy

  return (
    <section
      ref={setNodeRef}
      aria-label={status.name}
      data-drop-target={isTarget || undefined}
      className="flex h-full min-w-56 flex-1 flex-col"
    >
      <header className="flex h-9 shrink-0 items-center gap-2 px-1.5">
        <ToneDot color={status.color} />
        <TruncatedText text={status.name} className="text-xs font-medium" />
        <span className="text-xs text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        {!isDone && <DueCounts tasks={tasks} />}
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
      <SortableContext
        items={tasks}
        strategy={sort === "manual" ? ordered : keepOrder}
      >
        <div
          className={cn(
            "no-scrollbar min-h-0 flex-1 gap-1.5 overflow-y-auto rounded-lg p-0.5 pb-8 transition-colors",
            isAlone
              ? "grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] content-start items-start"
              : "flex flex-col",
            isTarget && "bg-muted/40"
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
