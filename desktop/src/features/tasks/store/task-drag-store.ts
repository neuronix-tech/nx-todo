import { create } from "zustand"

import type { TaskDrop } from "@/features/tasks/types/task-drop"

interface TaskDragState {
  draggedIds: Set<string>
  drop: TaskDrop | null
  start: (taskIds: string[]) => void
  aim: (drop: TaskDrop | null) => void
  finish: () => void
}

const NOTHING = { draggedIds: new Set<string>(), drop: null }

export const useTaskDragStore = create<TaskDragState>((set) => ({
  ...NOTHING,
  start: (taskIds) => set({ draggedIds: new Set(taskIds), drop: null }),
  aim: (drop) => set({ drop }),
  finish: () => set(NOTHING),
}))
