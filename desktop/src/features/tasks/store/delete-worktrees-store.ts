import { create } from "zustand"

interface DeleteWorktreesState {
  taskIds: string[]
  laterTaskIds: string[]
  shownAt: number | null
  ask: (taskIds: string[]) => void
  show: () => void
  close: () => void
}

function join(first: string[], second: string[]): string[] {
  return [...new Set([...first, ...second])]
}

export const useDeleteWorktreesStore = create<DeleteWorktreesState>((set) => ({
  taskIds: [],
  laterTaskIds: [],
  shownAt: null,
  ask: (taskIds) =>
    set((state) =>
      state.shownAt === null
        ? { taskIds: join(state.taskIds, taskIds) }
        : { laterTaskIds: join(state.laterTaskIds, taskIds) }
    ),
  show: () => set({ shownAt: Date.now() }),
  close: () =>
    set((state) => ({
      taskIds: state.laterTaskIds,
      laterTaskIds: [],
      shownAt: null,
    })),
}))
