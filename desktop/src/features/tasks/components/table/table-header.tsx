import { TABLE_HEADER_HEIGHT } from "@/features/tasks/constants/row-sizes"
import { useTaskColumns } from "@/features/tasks/hooks/layout/use-task-columns"
import { nextTableSort } from "@/features/tasks/utils/next-table-sort"
import { useTableSort } from "@/features/views/hooks/use-table-sort"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { IconArrowDown, IconArrowUp } from "@tabler/icons-react"

export function TableHeader() {
  const columns = useTaskColumns()
  const { sort, changeSort } = useTableSort()

  return (
    <div
      role="row"
      style={{ height: TABLE_HEADER_HEIGHT }}
      className="sticky top-0 z-20 flex items-center bg-background pr-3 pl-7 text-xs font-medium"
    >
      {columns.map(({ id, label, className, sortValue }) => {
        const direction = sort?.columnId === id ? sort.direction : undefined
        return (
          <div
            key={id}
            role="columnheader"
            aria-sort={direction}
            className={cn("shrink-0", className)}
          >
            {sortValue ? (
              <Button
                variant="ghost"
                size="sm"
                className={cn(id === "title" && "-ml-2")}
                onClick={() => changeSort(nextTableSort(sort, id))}
              >
                {label}
                {direction === "ascending" && <IconArrowUp />}
                {direction === "descending" && <IconArrowDown />}
              </Button>
            ) : (
              <span className="px-2">{label}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
