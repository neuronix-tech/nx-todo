import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react"

import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { useReadTasks } from "@/features/tasks/hooks/reading/use-read-tasks"
import { useTaskActions } from "@/features/tasks/hooks/actions/use-task-actions"
import { isQuickPickerField } from "@/features/tasks/store/task-dialog-store"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import { readTaskId } from "@/features/tasks/utils/read-task-id"

import { ContextMenu, ContextMenuTrigger } from "@/components/ui/context-menu"
import { TaskMenuContent } from "@/features/tasks/components/menus/task-menu-content"

interface TaskSurfaceProps {
  ref?: Ref<HTMLDivElement>
  role?: "table"
  className: string
  children: ReactNode
}

function isInside(target: EventTarget, selector: string): boolean {
  return target instanceof Element && target.closest(selector) !== null
}

function readField(target: EventTarget): string | undefined {
  if (!(target instanceof Element)) return undefined
  return target.closest<HTMLElement>("[data-field]")?.dataset.field
}

export function TaskSurface({
  ref,
  role,
  className,
  children,
}: TaskSurfaceProps) {
  const { openTask } = useOpenTask()
  const { readAround, readTasks } = useReadTasks()
  const { edit } = useTaskActions()
  const [menuTaskIds, setMenuTaskIds] = useState<string[]>([])
  const pointer = useRef({ x: -1, y: -1 })

  function handlePointerMove({ target, clientX, clientY }: PointerEvent) {
    const { x, y } = pointer.current
    if (x === clientX && y === clientY) return
    pointer.current = { x: clientX, y: clientY }
    if (useTaskDragStore.getState().draggedIds.size > 0) return
    const taskId = readTaskId(target)
    const { focusedTaskId, isFromKeyboard, focusTask } =
      useTaskFocusStore.getState()
    if (!taskId || (taskId === focusedTaskId && !isFromKeyboard)) return
    focusTask(taskId)
  }

  function handleClickCapture(event: MouseEvent) {
    const taskId = readTaskId(event.target)
    const { canSelect } = useTaskFocusStore.getState()
    if (!taskId || !canSelect) return
    const { toggle, selectUpTo } = useTaskSelectionStore.getState()
    const isToggling =
      event.metaKey || isInside(event.target, "[data-select-task]")
    if (!event.shiftKey && !isToggling) return
    event.preventDefault()
    event.stopPropagation()
    if (event.shiftKey) selectUpTo(taskId)
    else toggle(taskId)
  }

  function handleClick({ target }: MouseEvent) {
    const taskId = readTaskId(target)
    if (!taskId) return
    const field = readField(target)
    if (isQuickPickerField(field)) edit(readAround(taskId), field)
    else openTask(taskId)
  }

  function handleContextMenuCapture(event: MouseEvent) {
    const taskId = readTaskId(event.target)
    if (taskId) {
      setMenuTaskIds(readAround(taskId).map(({ id }) => id))
      return
    }
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <div
            ref={ref}
            role={role}
            aria-label={role && "Tasks"}
            onPointerMove={handlePointerMove}
            onClickCapture={handleClickCapture}
            onClick={handleClick}
            onContextMenuCapture={handleContextMenuCapture}
            className={className}
          />
        }
      >
        {children}
      </ContextMenuTrigger>
      <TaskMenuContent tasks={readTasks(menuTaskIds)} />
    </ContextMenu>
  )
}
