import { create } from "zustand"

interface AttachState {
  taskId: string | null
  openAttach: (taskId: string) => void
  closeAttach: () => void
}

export const useAttachStore = create<AttachState>((set) => ({
  taskId: null,
  openAttach: (taskId) => set({ taskId }),
  closeAttach: () => set({ taskId: null }),
}))
