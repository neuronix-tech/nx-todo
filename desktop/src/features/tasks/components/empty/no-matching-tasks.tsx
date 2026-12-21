import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { countOf } from "@/lib/format/count-of"

import { EmptyFilterState } from "@/components/data-display/empty-filter-state"
import { Button } from "@/components/ui/button"

interface NoMatchingTasksProps {
  total: number
  otherCount: number
}

export function NoMatchingTasks({ total, otherCount }: NoMatchingTasksProps) {
  const { tab, setTab } = usePageTab()
  const { clearFilters } = usePageView()
  const search = useTaskSearch()
  const hasOthers = tab !== null && tab !== "all" && otherCount > 0

  const others = hasOthers
    ? ` The other tabs have ${countOf(otherCount, "tasks")}.`
    : ""

  function handleClear() {
    clearFilters()
    search.onChange("")
  }

  return (
    <EmptyFilterState
      description={`You have ${countOf(total, "tasks")} here, but nothing matches your search and filters.${others}`}
      onClearFilters={handleClear}
      extra={
        hasOthers && (
          <Button variant="outline" size="sm" onClick={() => setTab("all")}>
            Search all
          </Button>
        )
      }
    />
  )
}
