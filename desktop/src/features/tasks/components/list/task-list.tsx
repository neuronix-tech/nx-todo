import { useState } from "react"

import { LIST_TOP_SPACE } from "@/features/tasks/constants/row-sizes"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { groupOffsets } from "@/features/tasks/utils/group-offsets"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

import { TaskDragArea } from "@/features/tasks/components/drag/task-drag-area"
import { TaskGroupSection } from "@/features/tasks/components/groups/task-group-section"
import { TaskRow } from "@/features/tasks/components/list/task-row"
import { TaskSurface } from "@/features/tasks/components/surface/task-surface"

export function TaskList({ groups }: { groups: TaskGroup[] }) {
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const offsets = groupOffsets(groups, LIST_TOP_SPACE)
  useRememberedScroll(scroller, `${useViewKey()}:list`)

  return (
    <TaskDragArea groups={groups}>
      <TaskSurface
        ref={setScroller}
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-18"
      >
        <div style={{ height: LIST_TOP_SPACE }} />
        {groups.map((group, index) => (
          <TaskGroupSection
            key={group.status.id}
            group={group}
            scroller={scroller}
            offset={offsets[index] ?? 0}
            rowRole="button"
            Content={TaskRow}
          />
        ))}
      </TaskSurface>
    </TaskDragArea>
  )
}
