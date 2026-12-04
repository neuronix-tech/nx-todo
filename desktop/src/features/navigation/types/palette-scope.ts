import type {
  Question,
  TaskTransaction,
} from "@/features/navigation/types/transaction"
import type { ItemAction } from "@/types/bindings/integrations"
import type { Resource } from "@/types/bindings/resources"
import type { Task } from "@/types/bindings/tasks"

export type PaletteScope =
  | { kind: "task"; task: Task }
  | { kind: "pickTask"; transaction: TaskTransaction }
  | { kind: "item"; resource: Resource; action: ItemAction }
  | {
      kind: "ask"
      title: string
      question: Question
      answer: (value: string) => void
    }
