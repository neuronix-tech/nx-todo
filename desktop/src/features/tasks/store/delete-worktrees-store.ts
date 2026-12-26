import { create } from "zustand"

interface DeleteWorktreesState {
  taskIds: string[]
  laterTaskIds: string[]
  alarmTaskIds: string[]
  shownAt: number | null
  firstResourceIds: string[]
  ask: (taskIds: string[]) => void
  askFromAlarm: (taskIds: string[]) => void
  show: (firstResourceIds: string[]) => void
  close: () => void
}

function join(first: string[], second: string[]): string[] {
  return [...new Set([...first, ...second])]
}

export const useDeleteWorktreesStore = create<DeleteWorktreesState>(
  (set, get) => ({
    taskIds: [],
    laterTaskIds: [],
    alarmTaskIds: [],
    shownAt: null,
    firstResourceIds: [],
    ask: (taskIds) =>
      set((state) => ({
        alarmTaskIds: state.alarmTaskIds.filter((id) => !taskIds.includes(id)),
        ...(state.shownAt === null
          ? { taskIds: join(state.taskIds, taskIds) }
          : { laterTaskIds: join(state.laterTaskIds, taskIds) }),
      })),
    askFromAlarm: (taskIds) => {
      get().ask(taskIds)
      set((state) => ({ alarmTaskIds: join(state.alarmTaskIds, taskIds) }))
    },
    show: (firstResourceIds) => set({ shownAt: Date.now(), firstResourceIds }),
    close: () =>
      set((state) => ({
        taskIds: state.laterTaskIds,
        laterTaskIds: [],
        shownAt: null,
      })),
  })
)
