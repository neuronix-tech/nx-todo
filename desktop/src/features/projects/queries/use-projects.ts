import { useQuery } from "@tanstack/react-query"

import { getProjects } from "@/features/projects/services/get-projects"

export function useProjects() {
  return useQuery({ queryKey: ["projects"], queryFn: getProjects })
}
