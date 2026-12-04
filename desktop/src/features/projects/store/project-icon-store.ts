import { create } from "zustand"

interface ProjectIconState {
  projectId: string | null
  opening: number
  openIcon: (projectId: string) => void
  closeIcon: () => void
}

export const useProjectIconStore = create<ProjectIconState>((set) => ({
  projectId: null,
  opening: 0,
  openIcon: (projectId) =>
    set(({ opening }) => ({ projectId, opening: opening + 1 })),
  closeIcon: () => set({ projectId: null }),
}))
