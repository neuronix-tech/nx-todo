import { create } from "zustand"

interface AttachLinkState {
  taskId: string | null
  openAttach: (taskId: string) => void
  closeAttach: () => void
}

export const useAttachLinkStore = create<AttachLinkState>((set) => ({
  taskId: null,
  openAttach: (taskId) => set({ taskId }),
  closeAttach: () => set({ taskId: null }),
}))
