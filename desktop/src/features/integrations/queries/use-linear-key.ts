import { useQuery } from "@tanstack/react-query"

import { hasLinearKey } from "@/features/integrations/services/has-linear-key"

export const LINEAR_KEY = ["linear-key"]

export function useLinearKey() {
  return useQuery({ queryKey: LINEAR_KEY, queryFn: hasLinearKey })
}
