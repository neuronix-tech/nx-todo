import { useQuery } from "@tanstack/react-query"

import { getSourceIcons } from "@/features/integrations/services/get-source-icons"
import type { Provider } from "@/types/bindings/integrations"

const FRESH_MS = 60_000

export function useSourceIcons(provider: Provider, isEnabled = true) {
  return useQuery({
    queryKey: ["external", "source-icons", provider],
    queryFn: () => getSourceIcons(provider),
    staleTime: FRESH_MS,
    enabled: isEnabled,
  })
}
