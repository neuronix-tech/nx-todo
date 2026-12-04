import { useQuery } from "@tanstack/react-query"

import { getDuplicates } from "@/features/duplicates/services/get-duplicates"

export function useDuplicates() {
  return useQuery({ queryKey: ["duplicates"], queryFn: getDuplicates })
}
