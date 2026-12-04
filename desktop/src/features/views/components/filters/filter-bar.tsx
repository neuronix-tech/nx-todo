import { useActiveFilters } from "@/features/views/hooks/use-active-filters"
import { useSaveViewStore } from "@/features/views/store/save-view-store"
import { useViewStore } from "@/features/views/store/view-store"

import { Button } from "@/components/ui/button"
import { FilterChip } from "@/features/views/components/filters/filter-chip"

export function FilterBar() {
  const filters = useActiveFilters()
  const viewId = useViewStore((state) => state.viewId)
  const clearFilter = useViewStore((state) => state.clearFilter)
  const clearFilters = useViewStore((state) => state.clearFilters)
  const openSave = useSaveViewStore((state) => state.openSave)

  if (filters.length === 0) return null

  return (
    <div className="shrink-0 px-3 py-2">
      <div className="flex items-start justify-between gap-5 rounded-md bg-secondary p-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {filters.map((filter) => (
            <FilterChip
              key={filter.key}
              label={filter.label}
              values={filter.values}
              onRemove={() => clearFilter(filter.key)}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {viewId === null && (
            <Button variant="ghost" onClick={openSave}>
              Save view
            </Button>
          )}
          <Button variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      </div>
    </div>
  )
}
