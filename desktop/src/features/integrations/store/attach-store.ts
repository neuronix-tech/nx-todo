import { create } from "zustand"

interface AttachState {
  taskId: string | null
  opening: number
  openAttach: (taskId: string) => void
  closeAttach: () => void
}

export const useAttachStore = create<AttachState>((set) => ({
  taskId: null,
  opening: 0,
  openAttach: (taskId) =>
    set(({ opening }) => ({ taskId, opening: opening + 1 })),
  closeAttach: () => set({ taskId: null }),
}))
