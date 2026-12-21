import { create } from "zustand"

import type { Task } from "@/types/bindings/tasks"

export interface DeleteRequest {
  tasks: Task[]
  beforeDelete?: () => void
}

interface DeleteTaskState {
  request: DeleteRequest | null
  isQueued: boolean
  ask: (request: DeleteRequest) => void
  queue: () => void
  unqueue: () => void
  close: () => void
}

export const useDeleteTaskStore = create<DeleteTaskState>((set) => ({
  request: null,
  isQueued: false,
  ask: (request) => set({ request, isQueued: false }),
  queue: () => set({ isQueued: true }),
  unqueue: () => set({ isQueued: false }),
  close: () => set({ request: null, isQueued: false }),
}))
