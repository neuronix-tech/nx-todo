import { useQuery } from "@tanstack/react-query"

import { getAutomationRuns } from "@/features/automations/services/get-automation-runs"

export function useAutomationRuns() {
  return useQuery({ queryKey: ["automation-runs"], queryFn: getAutomationRuns })
}
