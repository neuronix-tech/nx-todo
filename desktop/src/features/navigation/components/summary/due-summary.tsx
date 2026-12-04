import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"

import { DueCount } from "@/features/navigation/components/summary/due-count"

const SHOWN_FILTERS = DUE_FILTERS.filter((due) => due.value !== "week")

export function DueSummary() {
  const counts = useFilterCounts()

  return (
    <div
      role="group"
      aria-label="Due dates"
      className="flex shrink-0 items-center gap-0.5"
    >
      {SHOWN_FILTERS.map((due) => (
        <DueCount
          key={due.value}
          due={due}
          count={counts.due.get(due.value) ?? 0}
        />
      ))}
    </div>
  )
}
