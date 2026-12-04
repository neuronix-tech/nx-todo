import type { TableSort } from "@/features/tasks/types/table-sort"
import type { TaskColumn } from "@/features/tasks/types/task-column"

import { Button } from "@/components/ui/button"
import { TableHead } from "@/components/ui/table"
import { IconArrowDown, IconArrowUp } from "@tabler/icons-react"

interface TableHeaderCellProps {
  column: TaskColumn
  sort: TableSort | null
  onSort: () => void
}

export function TableHeaderCell({
  column,
  sort,
  onSort,
}: TableHeaderCellProps) {
  const direction = sort?.columnId === column.id ? sort.direction : undefined

  return (
    <TableHead aria-sort={direction} className={column.className}>
      <Button variant="ghost" size="sm" className="-ml-2" onClick={onSort}>
        {column.label}
        {direction === "ascending" && <IconArrowUp />}
        {direction === "descending" && <IconArrowDown />}
      </Button>
    </TableHead>
  )
}
