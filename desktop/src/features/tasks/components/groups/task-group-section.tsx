import type { ComponentType } from "react"
import { useDroppable } from "@dnd-kit/core"

import {
  GROUP_HEADER_HEIGHT,
  OLDER_ROW_HEIGHT,
  ROW_HEIGHT,
} from "@/features/tasks/constants/row-sizes"
import { useTaskWindow } from "@/features/tasks/hooks/layout/use-task-window"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"

import { OlderTasksLink } from "@/features/tasks/components/groups/older-tasks-link"
import { TaskGroupHeader } from "@/features/tasks/components/groups/task-group-header"
import {
  TaskRowFrame,
  type TaskRowContentProps,
} from "@/features/tasks/components/groups/task-row-frame"

interface TaskGroupSectionProps {
  group: TaskGroup
  scroller: HTMLElement | null
  offset: number
  top?: number
  rowRole: "button" | "row"
  Content: ComponentType<TaskRowContentProps>
}

export function TaskGroupSection({
  group,
  scroller,
  offset,
  top = 0,
  rowRole,
  Content,
}: TaskGroupSectionProps) {
  const { status, olderCount, isCollapsed } = group
  const tasks = isCollapsed ? [] : group.tasks
  const { setNodeRef } = useDroppable({ id: status.id })
  const isTarget = useTaskDragStore(({ drop }) => drop?.statusId === status.id)
  const { rows, before, after } = useTaskWindow({
    scroller,
    count: tasks.length,
    rowSize: ROW_HEIGHT,
    offset: offset + GROUP_HEADER_HEIGHT,
    covered: top + GROUP_HEADER_HEIGHT,
    findRow: (taskId) => tasks.findIndex(({ id }) => id === taskId),
  })

  return (
    <section
      ref={setNodeRef}
      role={rowRole === "row" ? "rowgroup" : undefined}
      aria-label={status.name}
      data-status-id={status.id}
      data-drop-target={isTarget || undefined}
      className="rounded-lg data-drop-target:bg-row-selected/40"
    >
      <TaskGroupHeader group={group} top={top} />
      <div style={{ paddingTop: before, paddingBottom: after }}>
        {rows.map(({ index }) => {
          const task = tasks[index]
          return (
            task && (
              <TaskRowFrame
                key={task.id}
                task={task}
                isDone={isFinished(status)}
                role={rowRole}
                previousId={tasks[index - 1]?.id}
                nextId={tasks[index + 1]?.id}
                Content={Content}
              />
            )
          )
        })}
      </div>
      {olderCount > 0 && !isCollapsed && (
        <div
          data-motion-key={`older-${status.id}`}
          className="flex items-center"
          style={{ height: OLDER_ROW_HEIGHT }}
        >
          <OlderTasksLink status={status} count={olderCount} className="ml-6" />
        </div>
      )}
    </section>
  )
}
