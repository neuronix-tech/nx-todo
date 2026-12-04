import { useQuery } from "@tanstack/react-query"

import { getPreferences } from "@/features/preferences/services/get-preferences"

export function usePreferences() {
  return useQuery({ queryKey: ["preferences"], queryFn: getPreferences })
}
