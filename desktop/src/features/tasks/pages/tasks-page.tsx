import { Navigate } from "react-router"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useClearOnEscape } from "@/features/tasks/hooks/selection/use-clear-on-escape"
import { useTaskGroups } from "@/features/tasks/hooks/layout/use-task-groups"
import { useTaskNavigation } from "@/features/tasks/hooks/selection/use-task-navigation"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"

import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { DueSummary } from "@/features/navigation/components/summary/due-summary"
import { ProjectSourcesButton } from "@/features/projects/components/list/project-sources-button"
import { TaskBoard } from "@/features/tasks/components/board/task-board"
import { TaskCalendar } from "@/features/tasks/components/calendar/task-calendar"
import { EmptyBoard } from "@/features/tasks/components/empty/empty-board"
import { EmptyTab } from "@/features/tasks/components/empty/empty-tab"
import { NoMatchingTasks } from "@/features/tasks/components/empty/no-matching-tasks"
import { TaskList } from "@/features/tasks/components/list/task-list"
import { QuickView } from "@/features/tasks/components/quick-view/quick-view"
import { SelectionBar } from "@/features/tasks/components/selection/selection-bar"
import { TaskTable } from "@/features/tasks/components/table/task-table"
import { SaveViewDialog } from "@/features/views/components/dialogs/save-view-dialog"
import { FilterBar } from "@/features/views/components/filters/filter-bar"
import { FilterMenu } from "@/features/views/components/menus/filter-menu"
import { LayoutToggle } from "@/features/views/components/selectors/layout-toggle"
import { SortPicker } from "@/features/views/components/selectors/sort-picker"
import { TaskTabs } from "@/features/views/components/tabs/task-tabs"
import { IconPlus } from "@tabler/icons-react"

export function TasksPage() {
  const visible = useVisibleTasks()
  const { isLoading, total, otherCount, tasks, olderCounts } = visible
  const { path, title, scope, parents, isMissing } = useTaskListPage()
  const { layout } = usePageView()
  const { tab } = usePageTab()
  const { groups, shown } = useTaskGroups(visible)
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const search = useTaskSearch()
  const { data: projects = [] } = useProjects()
  const project = projects.find(({ id }) => scope?.projectIds?.includes(id))
  const isCalendar = layout === "calendar"
  const hasTasks = tasks.length > 0 || (!isCalendar && olderCounts.size > 0)
  const listKey = `${path} ${tab ?? ""}`
  useClearOnEscape()
  useTaskNavigation({
    listKey: isCalendar ? `${listKey} calendar` : listKey,
    canSelect: !isCalendar,
    columns: isCalendar && hasTasks ? null : shown,
    groups: layout === "list" || layout === "table" ? groups : undefined,
  })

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
          <Button size="sm" onClick={() => openCreate(defaults)}>
            <IconPlus />
            Task
          </Button>
        </>
      }
      toolbar={
        <>
          <TaskTabs />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <FilterMenu />
            {(layout === "board" || layout === "list") && <SortPicker />}
            <LayoutToggle />
          </div>
        </>
      }
    >
      <FilterBar />
      <DataLoading isLoading={isLoading}>
        {total === 0 && otherCount === 0 && <EmptyBoard />}
        {total === 0 && otherCount > 0 && <EmptyTab otherCount={otherCount} />}
        {total > 0 && !hasTasks && (
          <NoMatchingTasks total={total} otherCount={otherCount} />
        )}
        {hasTasks && (
          <div className="relative flex min-h-0 flex-1 flex-col">
            {layout === "board" && <TaskBoard groups={groups} />}
            {layout === "list" && <TaskList groups={groups} />}
            {layout === "table" && <TaskTable groups={groups} />}
            {isCalendar && <TaskCalendar tasks={tasks} />}
            <SelectionBar />
          </div>
        )}
      </DataLoading>
      <QuickView />
      <SaveViewDialog />
    </Page>
  )
}
