import { useQuery } from "@tanstack/react-query"

import { getFocusList } from "@/features/focus/services/get-focus-list"

export function useFocusList() {
  return useQuery({ queryKey: ["focus-list"], queryFn: getFocusList })
}
