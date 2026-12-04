import { create } from "zustand"

import type { Resource } from "@/types/bindings/resources"

interface RenameResourceState {
  resource: Resource | null
  openRename: (resource: Resource) => void
  closeRename: () => void
}

export const useRenameResourceStore = create<RenameResourceState>((set) => ({
  resource: null,
  openRename: (resource) => set({ resource }),
  closeRename: () => set({ resource: null }),
}))
