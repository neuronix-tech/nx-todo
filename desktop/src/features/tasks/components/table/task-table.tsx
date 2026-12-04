import { useState } from "react"

import { useTaskColumns } from "@/features/tasks/hooks/use-task-columns"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import type { TableSort } from "@/features/tasks/types/table-sort"
import { sortByColumn } from "@/features/tasks/utils/sort-by-column"
import type { Task } from "@/types/bindings/tasks"

import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table"
import { TableHeaderCell } from "@/features/tasks/components/table/table-header-cell"
import { TaskTableRow } from "@/features/tasks/components/table/task-table-row"

export function TaskTable({ tasks }: { tasks: Task[] }) {
  const [sort, setSort] = useState<TableSort | null>(null)
  const columns = useTaskColumns()
  const rows = sortByColumn(tasks, columns, sort)
  useTaskNavigation([rows])

  function toggleSort(columnId: string) {
    if (sort?.columnId !== columnId) {
      setSort({ columnId, direction: "ascending" })
    } else {
      setSort(
        sort.direction === "ascending"
          ? { columnId, direction: "descending" }
          : null
      )
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-auto pb-8">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHeaderCell
                key={column.id}
                column={column}
                sort={sort}
                onSort={() => toggleSort(column.id)}
              />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((task) => (
            <TaskTableRow key={task.id} task={task} columns={columns} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
