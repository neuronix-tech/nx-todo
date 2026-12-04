import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import type { TaskColumn } from "@/features/tasks/types/task-column"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TableCell, TableRow } from "@/components/ui/table"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"
import { TaskCell } from "@/features/tasks/components/table/task-cell"

interface TaskTableRowProps {
  task: Task
  columns: TaskColumn[]
}

export function TaskTableRow({ task, columns }: TaskTableRowProps) {
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const { openTask } = useOpenTask()
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)

  function handleCellClick({ field }: TaskColumn) {
    if (field) openQuickPicker(task.id, field)
    else openTask(task.id)
  }

  return (
    <TaskContextMenu task={task}>
      <TableRow
        data-task-id={task.id}
        onPointerMove={() => focusTask(task.id)}
        className={cn(isFocused && "bg-muted/60")}
      >
        {columns.map((column) => (
          <TableCell
            key={column.id}
            className={cn("h-9 p-0", column.className, "pl-0")}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-label={`${column.label}: ${task.title}`}
              onClick={() => handleCellClick(column)}
              className={cn(
                "flex h-9 w-full min-w-0 items-center gap-2 overflow-hidden px-2 text-left",
                column.field ? "hover:bg-muted" : "pl-4"
              )}
            >
              <TaskCell task={task} columnId={column.id} />
            </button>
          </TableCell>
        ))}
      </TableRow>
    </TaskContextMenu>
  )
}
