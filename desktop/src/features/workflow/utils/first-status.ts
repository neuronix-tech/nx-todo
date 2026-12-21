import type { Status, StatusCategory } from "@/types/bindings/workflow"

export function firstStatus(
  statuses: Status[],
  category: StatusCategory
): Status | undefined {
  return statuses.find((status) => status.category === category)
}
