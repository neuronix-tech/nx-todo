import { create } from "zustand"

import type { Project } from "@/types/bindings/projects"

interface DeleteProjectState {
  project: Project | null
  askToDelete: (project: Project) => void
  close: () => void
}

export const useDeleteProjectStore = create<DeleteProjectState>((set) => ({
  project: null,
  askToDelete: (project) => set({ project }),
  close: () => set({ project: null }),
}))
