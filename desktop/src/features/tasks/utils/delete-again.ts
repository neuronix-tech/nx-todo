import { checkTasksDeletion } from "@/features/tasks/services/check-tasks-deletion"
import { deleteTasks } from "@/features/tasks/services/delete-tasks"

export async function deleteAgain(ids: string[]) {
  const checks = await checkTasksDeletion(ids)
  if (checks.some(({ action }) => action !== null)) {
    throw new Error("The task has open items. Delete it from its menu.")
  }
  await deleteTasks(ids)
}
