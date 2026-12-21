import { useState } from "react"

import { TABLE_HEADER_HEIGHT } from "@/features/tasks/constants/row-sizes"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { groupOffsets } from "@/features/tasks/utils/group-offsets"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

import { TaskDragArea } from "@/features/tasks/components/drag/task-drag-area"
import { TaskGroupSection } from "@/features/tasks/components/groups/task-group-section"
import { TaskSurface } from "@/features/tasks/components/surface/task-surface"
import { TableHeader } from "@/features/tasks/components/table/table-header"
import { TaskTableCells } from "@/features/tasks/components/table/task-table-cells"

export function TaskTable({ groups }: { groups: TaskGroup[] }) {
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const offsets = groupOffsets(groups, TABLE_HEADER_HEIGHT)
  useRememberedScroll(scroller, `${useViewKey()}:table`)

  return (
    <TaskDragArea groups={groups}>
      <TaskSurface
        ref={setScroller}
        role="table"
        className="min-h-0 flex-1 overflow-auto px-2 pb-18"
      >
        <TableHeader />
        {groups.map((group, index) => (
          <TaskGroupSection
            key={group.status.id}
            group={group}
            scroller={scroller}
            offset={offsets[index] ?? 0}
            top={TABLE_HEADER_HEIGHT}
            rowRole="row"
            Content={TaskTableCells}
          />
        ))}
      </TaskSurface>
    </TaskDragArea>
  )
}
