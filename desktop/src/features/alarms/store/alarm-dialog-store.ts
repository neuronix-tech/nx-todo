import { create } from "zustand"

import type { Alarm } from "@/types/bindings/alarms"

interface AlarmDialogState {
  editing: { taskId: string; alarm: Alarm | null } | null
  opening: number
  openEditor: (taskId: string, alarm?: Alarm | null) => void
  closeEditor: () => void
}

export const useAlarmDialogStore = create<AlarmDialogState>((set) => ({
  editing: null,
  opening: 0,
  openEditor: (taskId, alarm = null) =>
    set(({ opening }) => ({
      editing: { taskId, alarm },
      opening: opening + 1,
    })),
  closeEditor: () => set({ editing: null }),
}))
