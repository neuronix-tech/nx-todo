import { create } from "zustand"
import type { Update } from "@tauri-apps/plugin-updater"

type UpdateState = "idle" | "checking" | "current" | "installing" | "failed"

interface UpdateStore {
  update: Update | null
  state: UpdateState
  offered: string | null
  closedAt: number | null
  setUpdate: (update: Update | null) => void
  setState: (state: UpdateState) => void
  offer: (version: string) => void
  close: (closedAt: number) => void
}

export const useUpdateStore = create<UpdateStore>((set) => ({
  update: null,
  state: "idle",
  offered: null,
  closedAt: null,
  setUpdate: (update) => set({ update }),
  setState: (state) => set({ state }),
  offer: (version) => set({ offered: version }),
  close: (closedAt) => set({ offered: null, closedAt }),
}))
