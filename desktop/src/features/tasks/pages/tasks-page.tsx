import { Navigate } from "react-router"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { countOf } from "@/lib/format/count-of"
import { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"

import { EmptyFilterState } from "@/components/data-display/empty-filter-state"
import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { DueSummary } from "@/features/navigation/components/summary/due-summary"
import { ProjectSourcesButton } from "@/features/projects/components/list/project-sources-button"
import { TaskBoard } from "@/features/tasks/components/board/task-board"
import { TaskCalendar } from "@/features/tasks/components/calendar/task-calendar"
import { EmptyBoard } from "@/features/tasks/components/empty/empty-board"
import { TaskList } from "@/features/tasks/components/list/task-list"
import { TaskTable } from "@/features/tasks/components/table/task-table"
import { SaveViewDialog } from "@/features/views/components/dialogs/save-view-dialog"
import { FilterBar } from "@/features/views/components/filters/filter-bar"
import { FilterMenu } from "@/features/views/components/menus/filter-menu"
import { LayoutToggle } from "@/features/views/components/selectors/layout-toggle"
import { SortPicker } from "@/features/views/components/selectors/sort-picker"
import { IconPlus } from "@tabler/icons-react"

export function TasksPage() {
  const { isLoading, total, tasks, statuses } = useVisibleTasks()
  const { title, scope, parents, isMissing } = useTaskListPage()
  const { layout, clearFilters } = usePageView()
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const search = useTaskSearch()
  const { data: projects = [] } = useProjects()
  const project = projects.find(({ id }) => scope?.projectIds?.includes(id))

  function handleClear() {
    clearFilters()
    search.onChange("")
  }

  if (isMissing) return <Navigate to={parents[0]?.href ?? "/"} replace />

  return (
    <Page
      name={title}
      breadcrumbs={parents}
      search={search}
      detail={!scope?.due && <DueSummary />}
      actions={
        <>
          {project && <ProjectSourcesButton project={project} />}
          <FilterMenu />
          {(layout === "board" || layout === "list") && <SortPicker />}
          <LayoutToggle />
          <Button size="sm" onClick={() => openCreate(defaults)}>
            <IconPlus />
            Task
          </Button>
        </>
      }
    >
      <FilterBar />
      <DataLoading isLoading={isLoading}>
        {total === 0 && <EmptyBoard />}
        {total > 0 && tasks.length === 0 && (
          <EmptyFilterState
            description={`You have ${countOf(total, "tasks")} here, but nothing matches your search and filters.`}
            onClearFilters={handleClear}
          />
        )}
        {tasks.length > 0 && layout === "board" && (
          <TaskBoard tasks={tasks} statuses={statuses} />
        )}
        {tasks.length > 0 && layout === "list" && (
          <TaskList tasks={tasks} statuses={statuses} />
        )}
        {tasks.length > 0 && layout === "table" && <TaskTable tasks={tasks} />}
        {tasks.length > 0 && layout === "calendar" && (
          <TaskCalendar tasks={tasks} />
        )}
      </DataLoading>
      <SaveViewDialog />
    </Page>
  )
}
