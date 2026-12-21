import { useState } from "react"

import type { TaskGroup } from "@/features/tasks/types/task-group"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

import { BoardColumn } from "@/features/tasks/components/board/board-column"
import { TaskDragArea } from "@/features/tasks/components/drag/task-drag-area"
import { TaskSurface } from "@/features/tasks/components/surface/task-surface"

export function TaskBoard({ groups }: { groups: TaskGroup[] }) {
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  useRememberedScroll(scroller, `${useViewKey()}:board`)

  return (
    <TaskDragArea groups={groups}>
      <TaskSurface
        ref={setScroller}
        className="flex min-h-0 flex-1 gap-2 overflow-x-auto px-3 pt-1"
      >
        {groups.map((group) => (
          <BoardColumn
            key={group.status.id}
            group={group}
            isAlone={groups.length === 1}
          />
        ))}
      </TaskSurface>
    </TaskDragArea>
  )
}
