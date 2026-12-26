import type { NewTask, NewTaskPlace } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export type NewTaskOrder = Pick<NewTask, "statusId" | "priority" | "dueDate">

export function findNewTaskPlace(order: NewTaskOrder): Promise<NewTaskPlace> {
  return runCommand("find_new_task_place", { ...order })
}
