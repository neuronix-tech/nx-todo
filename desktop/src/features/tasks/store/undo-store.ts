import { create } from "zustand"

import type { UndoDirection } from "@/features/tasks/types/undo-direction"

const HISTORY_LIMIT = 30

export interface UndoEntry {
  title: string
  revert: () => Promise<UndoEntry | null>
}

interface UndoState {
  undo: UndoEntry[]
  redo: UndoEntry[]
  remember: (entry: UndoEntry) => void
  keep: (entry: UndoEntry, direction: UndoDirection) => void
  forget: (entry: UndoEntry) => void
  takeLast: (direction: UndoDirection) => UndoEntry | undefined
}

function without(entries: UndoEntry[], entry: UndoEntry): UndoEntry[] {
  return entries.filter((current) => current !== entry)
}

export const useUndoStore = create<UndoState>((set, get) => ({
  undo: [],
  redo: [],
  remember: (entry) =>
    set((state) => ({
      undo: [...state.undo, entry].slice(-HISTORY_LIMIT),
      redo: [],
    })),
  keep: (entry, direction) =>
    set((state) => ({
      [direction]: [...state[direction], entry].slice(-HISTORY_LIMIT),
    })),
  forget: (entry) =>
    set((state) => ({
      undo: without(state.undo, entry),
      redo: without(state.redo, entry),
    })),
  takeLast: (direction) => {
    const entries = get()[direction]
    set({ [direction]: entries.slice(0, -1) })
    return entries.at(-1)
  },
}))
