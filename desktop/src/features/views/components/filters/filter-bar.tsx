import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useActiveFilters } from "@/features/views/hooks/use-active-filters"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"
import { useSaveViewStore } from "@/features/views/store/save-view-store"
import { useUpdateView } from "@/features/views/hooks/use-update-view"
import { usePageView } from "@/features/views/hooks/use-page-view"

import { Button } from "@/components/ui/button"
import { FilterChip } from "@/features/views/components/filters/filter-chip"

export function FilterBar() {
  const filters = useActiveFilters()
  const { view, isDailyPriorities } = useTaskListPage()
  const { hasChanges, clearFilter, clearFilters, reset } = usePageView()
  const { updateView, isPending } = useUpdateView()
  const setFilterOpen = useFilterMenuStore((state) => state.setOpen)
  const openSave = useSaveViewStore((state) => state.openSave)

  if (filters.length === 0 && !hasChanges) return null

  return (
    <div className="shrink-0 px-3 py-2">
      <div className="flex items-start justify-between gap-5 rounded-md bg-secondary p-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {filters.map((filter) => (
            <FilterChip
              key={filter.key}
              label={filter.label}
              values={filter.values}
              onEdit={() => setFilterOpen(true, filter.label)}
              onRemove={() => clearFilter(filter.key)}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {view === null && (
            <>
              {!isDailyPriorities && (
                <Button variant="ghost" onClick={openSave}>
                  Save view
                </Button>
              )}
              <Button variant="ghost" onClick={clearFilters}>
                Clear filters
              </Button>
            </>
          )}
          {hasChanges && (
            <>
              <Button variant="ghost" onClick={reset}>
                Undo changes
              </Button>
              <Button
                variant="ghost"
                isLoading={isPending}
                onClick={updateView}
              >
                Save changes
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
