import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import type { TaskTransaction } from "@/features/navigation/types/transaction"
import type { Task } from "@/types/bindings/tasks"

export function askTaskScope(
  transaction: TaskTransaction,
  task: Task
): PaletteScope | null {
  const { ask, title, runOn } = transaction
  if (!ask) return null
  return {
    kind: "ask",
    title,
    question: typeof ask === "function" ? ask(task) : ask,
    answer: (value) => runOn(task, value),
  }
}
