import { create } from "zustand"

interface TaskFocusState {
  focusedTaskId: string | null
  columns: string[][]
  focusTask: (taskId: string | null) => void
  setColumns: (columns: string[][]) => void
}

export const useTaskFocusStore = create<TaskFocusState>((set) => ({
  focusedTaskId: null,
  columns: [],
  focusTask: (focusedTaskId) => set({ focusedTaskId }),
  setColumns: (columns) => set({ columns }),
}))
