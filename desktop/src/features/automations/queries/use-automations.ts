import { useQuery } from "@tanstack/react-query"

import { getAutomations } from "@/features/automations/services/get-automations"

export function useAutomations() {
  return useQuery({ queryKey: ["automations"], queryFn: getAutomations })
}
