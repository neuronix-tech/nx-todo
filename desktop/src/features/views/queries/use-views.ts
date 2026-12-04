import { useQuery } from "@tanstack/react-query"

import { getViews } from "@/features/views/services/get-views"

export function useViews() {
  return useQuery({ queryKey: ["views"], queryFn: getViews })
}
