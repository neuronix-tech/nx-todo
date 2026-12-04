import { create } from "zustand"

const HISTORY_LIMIT = 30

export interface UndoEntry {
  title: string
  revert: () => Promise<void>
}

interface UndoState {
  entries: UndoEntry[]
  remember: (entry: UndoEntry) => void
  forget: (entry: UndoEntry) => void
  takeLast: () => UndoEntry | undefined
}

export const useUndoStore = create<UndoState>((set, get) => ({
  entries: [],
  remember: (entry) =>
    set((state) => ({
      entries: [...state.entries, entry].slice(-HISTORY_LIMIT),
    })),
  forget: (entry) =>
    set((state) => ({
      entries: state.entries.filter((current) => current !== entry),
    })),
  takeLast: () => {
    const entries = get().entries
    set({ entries: entries.slice(0, -1) })
    return entries.at(-1)
  },
}))
