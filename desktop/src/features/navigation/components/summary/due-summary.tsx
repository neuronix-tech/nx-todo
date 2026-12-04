import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"

import { DueTile } from "@/features/navigation/components/summary/due-tile"

const SHOWN_FILTERS = DUE_FILTERS.filter((due) => due.value !== "week")

export function DueSummary() {
  const counts = useFilterCounts()

  return (
    <div
      role="group"
      aria-label="Due dates"
      className="grid shrink-0 grid-cols-3 gap-2 px-3 pt-1 pb-1"
    >
      {SHOWN_FILTERS.map((due) => (
        <DueTile
          key={due.value}
          due={due}
          count={counts.due.get(due.value) ?? 0}
        />
      ))}
    </div>
  )
}
