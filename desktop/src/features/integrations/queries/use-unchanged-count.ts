import { useQuery } from "@tanstack/react-query"

import { countUnchanged } from "@/features/integrations/services/count-unchanged"
import type { Provider } from "@/types/bindings/integrations"

export function useUnchangedCount(provider: Provider) {
  return useQuery({
    queryKey: ["unchanged-count", provider],
    queryFn: () => countUnchanged(provider),
  })
}
