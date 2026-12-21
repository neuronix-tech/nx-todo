import type { ReactNode } from "react"
import { DndContext, DragOverlay, type Modifier } from "@dnd-kit/core"

import { useTaskDrag } from "@/features/tasks/hooks/drag/use-task-drag"
import { useTaskMotion } from "@/features/tasks/hooks/layout/use-task-motion"
import type { TaskGroup } from "@/features/tasks/types/task-group"

import { DragStack } from "@/features/tasks/components/drag/drag-stack"
import { OtherStatuses } from "@/features/tasks/components/drag/other-statuses"

interface TaskDragAreaProps {
  groups: TaskGroup[]
  children: ReactNode
}

const POINTER_DISTANCE_PX = 10

const followPointer: Modifier = ({
  activatorEvent,
  draggingNodeRect,
  transform,
}) => {
  if (!(activatorEvent instanceof PointerEvent) || !draggingNodeRect) {
    return transform
  }
  const { clientX, clientY } = activatorEvent
  return {
    ...transform,
    x: transform.x + clientX - draggingNodeRect.left + POINTER_DISTANCE_PX,
    y: transform.y + clientY - draggingNodeRect.top + POINTER_DISTANCE_PX,
  }
}

export function TaskDragArea({ groups, children }: TaskDragAreaProps) {
  const dragProps = useTaskDrag(groups)
  const setMotionArea = useTaskMotion(groups)

  return (
    <DndContext {...dragProps}>
      <div
        ref={setMotionArea}
        className="relative flex min-h-0 flex-1 flex-col"
      >
        {children}
        <OtherStatuses shownIds={groups.map(({ status }) => status.id)} />
      </div>
      <DragOverlay
        dropAnimation={null}
        modifiers={[followPointer]}
        className="pointer-events-none"
      >
        <DragStack />
      </DragOverlay>
    </DndContext>
  )
}
