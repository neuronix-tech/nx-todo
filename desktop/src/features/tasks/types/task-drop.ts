export interface TaskDrop {
  statusId: string
  nextTaskId: string | null
  canOrder: boolean
  line: { taskId: string; edge: "before" | "after" } | null
}
