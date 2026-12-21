import { useTask } from "@/features/tasks/hooks/reading/use-task"
import { useQuickViewSide } from "@/features/tasks/hooks/layout/use-quick-view-side"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { taskCode } from "@/features/tasks/utils/task-code"

import { Kbd } from "@/components/ui/kbd"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"
import { QuickViewProperties } from "@/features/tasks/components/quick-view/quick-view-properties"
import { QuickViewText } from "@/features/tasks/components/quick-view/quick-view-text"

export function QuickView() {
  const isOpen = useQuickViewStore((state) => state.isOpen)
  const focusedTaskId = useTaskFocusStore((state) => state.focusedTaskId)
  const task = useTask(isOpen ? focusedTaskId : null)
  const viewRef = useQuickViewSide(task?.id ?? null)

  if (!task) return null

  return (
    <aside
      aria-label="Quick view"
      ref={viewRef}
      className="absolute top-14 right-4 z-20 flex max-h-[70%] w-105 max-w-[45%] animate-in flex-col gap-3 overflow-y-auto rounded-xl border bg-popover p-4 text-popover-foreground shadow-xl duration-100 fade-in-0 zoom-in-98 data-[side=left]:right-auto data-[side=left]:left-4"
    >
      <header className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
          <span className="font-mono">{taskCode(task)}</span>
          <span className="ml-auto flex items-center gap-1">
            <Kbd>↵</Kbd>
            Open
          </span>
        </div>
        <h2 className="flex items-start gap-2 text-sm font-semibold">
          <TaskProjectIcon task={task} className="mt-0.5 size-4" />
          <span className="min-w-0 break-words">{task.title}</span>
        </h2>
      </header>
      <QuickViewProperties task={task} />
      <QuickViewText taskId={task.id} />
    </aside>
  )
}
