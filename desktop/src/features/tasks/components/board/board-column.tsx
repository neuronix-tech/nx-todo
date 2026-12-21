import { useState } from "react"
import { useDroppable } from "@dnd-kit/core"

import { CARD_GAP, CARD_HEIGHT } from "@/features/tasks/constants/row-sizes"
import { useLanes } from "@/features/tasks/hooks/layout/use-lanes"
import { useTaskWindow } from "@/features/tasks/hooks/layout/use-task-window"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

import { BoardColumnHeader } from "@/features/tasks/components/board/board-column-header"
import { BoardTask } from "@/features/tasks/components/board/board-task"
import { OlderTasksLink } from "@/features/tasks/components/groups/older-tasks-link"

interface BoardColumnProps {
  group: TaskGroup
  isAlone: boolean
}

export function BoardColumn({ group, isAlone }: BoardColumnProps) {
  const { status, tasks, olderCount } = group
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const lanes = useLanes(scroller, isAlone)
  useRememberedScroll(scroller, `${useViewKey()}:board:${status.id}`)
  const { setNodeRef } = useDroppable({ id: status.id })
  const isTarget = useTaskDragStore(({ drop }) => drop?.statusId === status.id)
  const { rows, measure, before, after } = useTaskWindow({
    scroller,
    count: Math.ceil(tasks.length / lanes),
    rowSize: CARD_HEIGHT,
    gap: CARD_GAP,
    findRow: (taskId) => {
      const index = tasks.findIndex(({ id }) => id === taskId)
      return index === -1 ? -1 : Math.floor(index / lanes)
    },
  })

  return (
    <section
      ref={setNodeRef}
      aria-label={status.name}
      data-status-id={status.id}
      data-drop-target={isTarget || undefined}
      className="group/column flex h-full min-w-56 flex-1 flex-col"
    >
      <BoardColumnHeader group={group} />
      <div
        ref={setScroller}
        data-grid={isAlone || undefined}
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto rounded-lg p-1 pb-18 transition-colors group-data-drop-target/column:bg-row-selected/40"
      >
        <div style={{ paddingTop: before, paddingBottom: after }}>
          {rows.map(({ index, key }) => (
            <div
              key={key}
              ref={measure}
              data-index={index}
              className="grid items-start gap-1.5 not-last:mb-1.5"
              style={{
                gridTemplateColumns: `repeat(${lanes}, minmax(0, 1fr))`,
              }}
            >
              {tasks.slice(index * lanes, (index + 1) * lanes).map((task) => (
                <BoardTask
                  key={task.id}
                  task={task}
                  isDone={isFinished(status)}
                  isInGrid={isAlone}
                />
              ))}
            </div>
          ))}
        </div>
        {olderCount > 0 && (
          <div data-motion-key={`older-${status.id}`} className="mt-1">
            <OlderTasksLink status={status} count={olderCount} />
          </div>
        )}
      </div>
    </section>
  )
}
