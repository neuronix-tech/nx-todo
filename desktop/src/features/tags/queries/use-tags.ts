import { useQuery } from "@tanstack/react-query"

import { getTags } from "@/features/tags/services/get-tags"

export function useTags() {
  return useQuery({ queryKey: ["tags"], queryFn: getTags })
}
