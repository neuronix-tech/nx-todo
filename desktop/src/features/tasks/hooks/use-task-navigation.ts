import { useEffect } from "react"

import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import type { Task } from "@/types/bindings/tasks"

export function useTaskNavigation(columns: Task[][]) {
  const setColumns = useTaskFocusStore((state) => state.setColumns)

  useEffect(() => {
    setColumns(columns.map((tasks) => tasks.map((task) => task.id)))
  }, [columns, setColumns])
}
