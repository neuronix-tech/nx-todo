import { useMemo } from "react"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import { dueLevel, type DueLevel } from "@/features/tasks/utils/due-level"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"
import { useToday } from "@/hooks/dates/use-today"

import { EmptyFilterState } from "@/components/data-display/empty-filter-state"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { DueColumn } from "@/features/tasks/components/due/due-column"
import { FilterBar } from "@/features/views/components/filters/filter-bar"
import { FilterMenu } from "@/features/views/components/menus/filter-menu"
import { IconCalendar, IconPlus } from "@tabler/icons-react"

const LEVELS: { level: DueLevel; label: string }[] = [
  { level: "late", label: "Late" },
  { level: "today", label: "Today" },
  { level: "soon", label: "Soon" },
  { level: "later", label: "Later" },
]

export function DuePage() {
  const { isLoading, total, tasks } = useVisibleTasks()
  const { clearFilters } = usePageView()
  const search = useTaskSearch()
  const today = useToday()
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const columns = useMemo(
    () =>
      LEVELS.map(({ level }) =>
        tasks
          .filter(
            (task) => task.dueDate && dueLevel(task.dueDate, today) === level
          )
          .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
      ),
    [tasks, today]
  )
  useTaskNavigation(columns)

  function handleClear() {
    clearFilters()
    search.onChange("")
  }

  return (
    <Page
      name="Due"
      search={search}
      actions={
        <>
          <FilterMenu />
          <Button size="sm" onClick={() => openCreate(defaults)}>
            <IconPlus />
            Task
          </Button>
        </>
      }
    >
      <FilterBar />
      <DataLoading isLoading={isLoading}>
        {total === 0 && (
          <NoDataEmptyState
            icon={<IconCalendar />}
            title="Nothing is due"
            description="Give a task a due date with D and it shows here."
          />
        )}
        {total > 0 && tasks.length === 0 && (
          <EmptyFilterState
            description={`You have ${total} tasks with a date, but none match.`}
            onClearFilters={handleClear}
          />
        )}
        {tasks.length > 0 && (
          <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto px-3 pt-1">
            {LEVELS.map(({ level, label }, index) => (
              <DueColumn
                key={level}
                level={level}
                label={label}
                tasks={columns[index] ?? []}
              />
            ))}
          </div>
        )}
      </DataLoading>
    </Page>
  )
}
