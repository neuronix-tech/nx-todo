import { statusCategory } from "@/features/workflow/constants/status-categories"
import type { StatusCategory } from "@/types/bindings/workflow"

export function lastStatusReason(category: StatusCategory): string {
  return `${statusCategory(category)?.label} always keeps one status. Add another one to it first.`
}
