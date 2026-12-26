import type { Neighbor } from "@/types/bindings/tasks"

export interface TaskDrop {
  statusId: string
  neighbor: Neighbor | null
  line: Neighbor | null
}
