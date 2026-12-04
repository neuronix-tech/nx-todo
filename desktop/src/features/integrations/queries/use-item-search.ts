import { useQuery } from "@tanstack/react-query"

import { searchItems } from "@/features/integrations/services/search-items"
import { useDebouncedValue } from "@/hooks/data/use-debounced-value"
import { matchScore } from "@/lib/search/match-score"
import type { AvailableItem, Provider } from "@/types/bindings/integrations"

const FRESH_MS = 60_000
const TYPING_MS = 250
const MIN_QUERY = 2

function matches(item: AvailableItem, search: string): boolean {
  return matchScore(`${item.title} ${item.detail}`, search) > 0
}

export function useItemSearch(provider: Provider, search: string) {
  const query = useDebouncedValue(search.trim(), TYPING_MS)
  const mine = useQuery({
    queryKey: ["external", "items", provider, ""],
    queryFn: () => searchItems(provider, ""),
    staleTime: FRESH_MS,
  })
  const found = useQuery({
    queryKey: ["external", "items", provider, query],
    queryFn: () => searchItems(provider, query),
    enabled: query.length >= MIN_QUERY,
    staleTime: FRESH_MS,
  })

  const local = (mine.data ?? []).filter((item) => matches(item, search))
  const localIds = new Set(local.map((item) => item.externalId))
  const remote =
    search.trim() === query && query.length >= MIN_QUERY
      ? (found.data ?? []).filter((item) => !localIds.has(item.externalId))
      : []

  return {
    items: [...local, ...remote],
    isSearching: mine.isLoading || found.isFetching || search.trim() !== query,
    error: mine.error ?? found.error,
  }
}
