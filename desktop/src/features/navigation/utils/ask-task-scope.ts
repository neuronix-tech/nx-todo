import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import type { TaskTransaction } from "@/features/navigation/types/transaction"
import type { Task } from "@/types/bindings/tasks"

export function askTaskScope(
  { ask, title, onlyOne, runOn }: TaskTransaction,
  tasks: Task[]
): PaletteScope | null {
  const [first] = tasks
  if (!ask || !first || (onlyOne && tasks.length > 1)) return null
  return {
    kind: "ask",
    title,
    question: typeof ask === "function" ? ask(first) : ask,
    answer: (value) => runOn(tasks, value),
  }
}
