import { create } from "zustand"

import type { ListFocus } from "@/features/tasks/types/list-focus"
import type { TaskPageList } from "@/features/tasks/types/task-page-list"
import { keepFocus } from "@/features/tasks/utils/selection/keep-focus"

interface TaskFocusState extends TaskPageList, ListFocus {
  isFromKeyboard: boolean
  staysInPlace: boolean
  focusTask: (taskId: string | null) => void
  focusGroup: (groupId: string) => void
  focusFromKeyboard: (taskId: string | null) => void
  focusInPlace: (taskId: string) => void
  focusStop: (focus: ListFocus) => void
  showList: (list: TaskPageList) => void
}

export const useTaskFocusStore = create<TaskFocusState>((set) => ({
  focusedTaskId: null,
  focusedGroupId: null,
  isFromKeyboard: false,
  staysInPlace: false,
  listKey: "",
  canSelect: false,
  columns: [],
  groups: [],
  focusTask: (focusedTaskId) =>
    set({ focusedTaskId, focusedGroupId: null, isFromKeyboard: false }),
  focusGroup: (focusedGroupId) =>
    set({ focusedGroupId, focusedTaskId: null, isFromKeyboard: false }),
  focusFromKeyboard: (focusedTaskId) =>
    set({
      focusedTaskId,
      focusedGroupId: null,
      isFromKeyboard: true,
      staysInPlace: false,
    }),
  focusInPlace: (focusedTaskId) =>
    set({
      focusedTaskId,
      focusedGroupId: null,
      isFromKeyboard: true,
      staysInPlace: true,
    }),
  focusStop: (focus) =>
    set({ ...focus, isFromKeyboard: true, staysInPlace: false }),
  showList: (list) => set((state) => ({ ...list, ...keepFocus(state, list) })),
}))
