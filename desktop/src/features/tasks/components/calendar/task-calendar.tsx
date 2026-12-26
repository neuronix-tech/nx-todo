import { useEffect, useState } from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { format } from "date-fns"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTaskNavigation } from "@/features/tasks/hooks/selection/use-task-navigation"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { monthDays } from "@/features/tasks/utils/month-days"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"
import { toDateKey } from "@/lib/format/dates"
import type { Task } from "@/types/bindings/tasks"

import { CalendarDay } from "@/features/tasks/components/calendar/calendar-day"
import { TaskSurface } from "@/features/tasks/components/surface/task-surface"
import { MonthNavigation } from "@/features/tasks/components/calendar/month-navigation"
import {
  UNSCHEDULED_ID,
  UnscheduledTasks,
} from "@/features/tasks/components/calendar/unscheduled-tasks"

const DRAG_DISTANCE_PX = 5
const DAYS_IN_WEEK = 7

export function TaskCalendar({ tasks }: { tasks: Task[] }) {
  const [month, setMonth] = useState(() => new Date())
  const { path } = useTaskListPage()
  const { tab } = usePageTab()
  const { draggedIds, start, finish } = useTaskDragStore()
  const [grid, setGrid] = useState<HTMLDivElement | null>(null)
  useRememberedScroll(grid, `${useViewKey()}:calendar`)
  const { mutate } = useChangeTasks()
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE_PX },
    })
  )
  const days = monthDays(month).map((date) => ({
    date,
    tasks: tasks.filter((task) => task.dueDate === toDateKey(date)),
  }))
  const unscheduled = tasks.filter((task) => task.dueDate === null)
  const dragged = tasks.find((task) => draggedIds.has(task.id))
  useTaskNavigation({
    listKey: `${path} ${tab ?? ""} calendar`,
    canSelect: false,
    columns: [days.flatMap((day) => day.tasks), unscheduled],
  })

  useEffect(() => finish, [finish])

  function handleDragEnd({ over }: DragEndEvent) {
    finish()
    if (!over || !dragged) return
    const value = over.id === UNSCHEDULED_ID ? null : String(over.id)
    if (value !== dragged.dueDate) {
      mutate({ tasks: [dragged], change: { field: "dueDate", value } })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={({ active }) => start([String(active.id)])}
      onDragEnd={handleDragEnd}
      onDragCancel={finish}
    >
      <TaskSurface className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <MonthNavigation month={month} onChange={setMonth} />
          <div className="grid shrink-0 grid-cols-7 border-b">
            {days.slice(0, DAYS_IN_WEEK).map((day) => (
              <span
                key={day.date.toISOString()}
                className="px-2 py-1 text-[0.6875rem] text-muted-foreground"
              >
                {format(day.date, "EEE")}
              </span>
            ))}
          </div>
          <div
            ref={setGrid}
            className="grid min-h-0 flex-1 auto-rows-fr grid-cols-7 overflow-y-auto"
          >
            {days.map((day) => (
              <CalendarDay
                key={day.date.toISOString()}
                date={day.date}
                month={month}
                tasks={day.tasks}
              />
            ))}
          </div>
        </div>
        <UnscheduledTasks tasks={unscheduled} />
      </TaskSurface>
      <DragOverlay dropAnimation={null}>
        {dragged && (
          <div
            data-drag-stack
            className="truncate rounded-md border bg-card px-2 py-1 text-[0.6875rem] shadow-lg"
          >
            {dragged.title}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
