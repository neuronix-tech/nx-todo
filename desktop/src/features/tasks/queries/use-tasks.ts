import { useQuery } from "@tanstack/react-query"

import { getTasks } from "@/features/tasks/services/get-tasks"

export function useTasks() {
  return useQuery({ queryKey: ["tasks"], queryFn: getTasks })
}
