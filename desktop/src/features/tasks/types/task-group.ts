import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

export interface TaskGroup {
  status: Status
  tasks: Task[]
  olderCount: number
  isCollapsed: boolean
  isRecentFirst: boolean
}
