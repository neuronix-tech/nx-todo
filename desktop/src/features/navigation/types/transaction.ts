import type { ReactNode } from "react"

import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { Task } from "@/types/bindings/tasks"

interface TransactionBase {
  code: string
  title: string
  area: string
  icon: ReactNode
  shortcut?: ShortcutAction
}

export interface GlobalTransaction extends TransactionBase {
  run: () => void
}

export interface TaskTransaction extends TransactionBase {
  runOn: (task: Task) => void
}

export type Transaction = GlobalTransaction | TaskTransaction

export function needsTask(
  transaction: Transaction
): transaction is TaskTransaction {
  return "runOn" in transaction
}
