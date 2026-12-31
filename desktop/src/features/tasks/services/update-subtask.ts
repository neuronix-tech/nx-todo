import type { Subtask } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

type SubtaskChange = Pick<Subtask, "id"> & Partial<Subtask>

export function updateSubtask({
  id,
  title,
  isDone,
}: SubtaskChange): Promise<void> {
  return runCommand("update_subtask", { id, title, isDone })
}
