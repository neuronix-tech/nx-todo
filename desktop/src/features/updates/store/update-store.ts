import { create } from "zustand"
import type { Update } from "@tauri-apps/plugin-updater"

type UpdateState = "idle" | "checking" | "current" | "installing" | "failed"

interface UpdateStore {
  update: Update | null
  state: UpdateState
  announced: string | null
  setUpdate: (update: Update | null) => void
  setState: (state: UpdateState) => void
  announce: (version: string) => void
}

export const useUpdateStore = create<UpdateStore>((set) => ({
  update: null,
  state: "idle",
  announced: null,
  setUpdate: (update) => set({ update }),
  setState: (state) => set({ state }),
  announce: (version) => set({ announced: version }),
}))
