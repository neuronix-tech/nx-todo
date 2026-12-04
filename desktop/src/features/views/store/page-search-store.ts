import { create } from "zustand"

interface PageSearchState {
  searches: Record<string, string>
  setSearch: (path: string, search: string) => void
}

export const usePageSearchStore = create<PageSearchState>((set) => ({
  searches: {},
  setSearch: (path, search) =>
    set(({ searches }) => ({ searches: { ...searches, [path]: search } })),
}))
