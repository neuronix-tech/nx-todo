import type { ViewLayout } from "@/types/bindings/views"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

const BOARD_ORDER: StatusCategory[] = [
  "inactive",
  "backlog",
  "open",
  "active",
  "done",
  "canceled",
]
const RELEVANCE_ORDER: StatusCategory[] = [
  "active",
  "open",
  "backlog",
  "inactive",
  "done",
  "canceled",
]

export function orderStatuses(
  statuses: Status[],
  layout: ViewLayout
): Status[] {
  const order = layout === "board" ? BOARD_ORDER : RELEVANCE_ORDER
  return order.flatMap((category) =>
    statuses.filter((status) => status.category === category)
  )
}
