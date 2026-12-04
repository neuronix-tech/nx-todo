import { create } from "zustand"

interface ProjectSourcesState {
  projectId: string | null
  openSources: (projectId: string) => void
  closeSources: () => void
}

export const useProjectSourcesStore = create<ProjectSourcesState>((set) => ({
  projectId: null,
  openSources: (projectId) => set({ projectId }),
  closeSources: () => set({ projectId: null }),
}))
