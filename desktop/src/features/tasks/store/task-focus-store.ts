import { create } from "zustand"

import type { ListFocus } from "@/features/tasks/types/list-focus"
import type { TaskPageList } from "@/features/tasks/types/task-page-list"
import { keepFocus } from "@/features/tasks/utils/selection/keep-focus"

interface TaskFocusState extends TaskPageList, ListFocus {
  isFromKeyboard: boolean
  staysInPlace: boolean
  awaitedTaskId: string | null
  focusTask: (taskId: string | null) => void
  focusGroup: (groupId: string) => void
  focusFromKeyboard: (taskId: string | null) => void
  focusInPlace: (taskId: string) => void
  focusStop: (focus: ListFocus) => void
  stopAwaiting: () => void
  showList: (list: TaskPageList) => void
}

export const useTaskFocusStore = create<TaskFocusState>((set) => ({
  focusedTaskId: null,
  focusedGroupId: null,
  isFromKeyboard: false,
  staysInPlace: false,
  awaitedTaskId: null,
  listKey: "",
  canSelect: false,
  columns: [],
  groups: [],
  focusTask: (focusedTaskId) =>
    set({
      focusedTaskId,
      focusedGroupId: null,
      isFromKeyboard: false,
      staysInPlace: false,
      awaitedTaskId: null,
    }),
  focusGroup: (focusedGroupId) =>
    set({
      focusedGroupId,
      focusedTaskId: null,
      isFromKeyboard: false,
      staysInPlace: false,
      awaitedTaskId: null,
    }),
  focusFromKeyboard: (focusedTaskId) =>
    set(({ columns }) => ({
      focusedTaskId,
      focusedGroupId: null,
      isFromKeyboard: true,
      staysInPlace: false,
      awaitedTaskId: columns.some((ids) => ids.includes(focusedTaskId ?? ""))
        ? null
        : focusedTaskId,
    })),
  focusInPlace: (focusedTaskId) =>
    set({
      focusedTaskId,
      focusedGroupId: null,
      isFromKeyboard: true,
      staysInPlace: true,
      awaitedTaskId: null,
    }),
  focusStop: (focus) =>
    set({
      ...focus,
      isFromKeyboard: true,
      staysInPlace: false,
      awaitedTaskId: null,
    }),
  stopAwaiting: () => set({ awaitedTaskId: null }),
  showList: (list) => set((state) => ({ ...list, ...keepFocus(state, list) })),
}))
