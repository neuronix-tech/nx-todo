import { create } from "zustand"

import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import type { TaskPageList } from "@/features/tasks/types/task-page-list"
import type { TaskSelection } from "@/features/tasks/types/task-selection"
import {
  EMPTY_SELECTION,
  keepShown,
  selectAll,
  selectUpTo,
  stepSelection,
  toggleAll,
  toggleSelected,
} from "@/features/tasks/utils/selection/select-tasks"

interface TaskSelectionState extends TaskSelection {
  listKey: string
  isSelectingNextList: boolean
  toggle: (taskId: string) => void
  step: (currentId: string, nextId: string) => string
  selectUpTo: (taskId: string) => void
  selectShown: () => void
  toggleShown: () => void
  selectNextList: () => void
  clear: () => void
  showList: (list: TaskPageList) => void
}

function shownOrder(): string[] {
  return useTaskFocusStore.getState().columns.flat()
}

export const useTaskSelectionStore = create<TaskSelectionState>((set, get) => ({
  ...EMPTY_SELECTION,
  listKey: "",
  isSelectingNextList: false,
  toggle: (taskId) => set((state) => toggleSelected(state, taskId)),
  step: (currentId, nextId) => {
    const { selection, highlightedId } = stepSelection(get(), currentId, nextId)
    set(selection)
    return highlightedId
  },
  selectUpTo: (taskId) =>
    set((state) => selectUpTo(state, shownOrder(), taskId)),
  selectShown: () => set(selectAll(shownOrder())),
  toggleShown: () => set((state) => toggleAll(state, shownOrder())),
  selectNextList: () => set({ isSelectingNextList: true }),
  clear: () => set(EMPTY_SELECTION),
  showList: ({ listKey, canSelect, columns }) =>
    set((state) => {
      const order = columns.flat()
      const isNew = listKey !== state.listKey
      if (isNew || !canSelect) {
        const selection =
          canSelect && state.isSelectingNextList
            ? selectAll(order)
            : EMPTY_SELECTION
        return { ...selection, listKey, isSelectingNextList: false }
      }
      return keepShown(state, order)
    }),
}))
