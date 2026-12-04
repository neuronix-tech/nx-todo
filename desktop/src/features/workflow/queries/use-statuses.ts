import { useQuery } from "@tanstack/react-query"

import { getStatuses } from "@/features/workflow/services/get-statuses"

export function useStatuses() {
  return useQuery({ queryKey: ["statuses"], queryFn: getStatuses })
}
