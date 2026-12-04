import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTaskColumns } from "@/features/tasks/hooks/use-task-columns"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import { sortByColumn } from "@/features/tasks/utils/sort-by-column"
import { useViewStore } from "@/features/views/store/view-store"
import type { Task } from "@/types/bindings/tasks"

import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table"
import { TableHeaderCell } from "@/features/tasks/components/table/table-header-cell"
import { TaskTableRow } from "@/features/tasks/components/table/task-table-row"

export function TaskTable({ tasks }: { tasks: Task[] }) {
  const { path } = useTaskListPage()
  const sort = useViewStore((state) => state.tableSorts[path] ?? null)
  const changeTableSort = useViewStore((state) => state.changeTableSort)
  const columns = useTaskColumns()
  const rows = sortByColumn(tasks, columns, sort)
  useTaskNavigation([rows])

  function toggleSort(columnId: string) {
    if (sort?.columnId !== columnId) {
      changeTableSort(path, { columnId, direction: "ascending" })
    } else {
      changeTableSort(
        path,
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
