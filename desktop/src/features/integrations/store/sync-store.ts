import { create } from "zustand"

interface SyncStore {
  isSyncing: boolean
  setSyncing: (isSyncing: boolean) => void
}

export const useSyncStore = create<SyncStore>((set) => ({
  isSyncing: false,
  setSyncing: (isSyncing) => set({ isSyncing }),
}))
