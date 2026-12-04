import type { ReactNode } from "react"

import type { PickerOption } from "@/components/forms/option-list"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { Task } from "@/types/bindings/tasks"

export interface Question {
  placeholder: string
  options?: PickerOption[]
}

interface TransactionBase {
  code: string
  title: string
  area: string
  icon: ReactNode
  keywords?: string
  shortcut?: ShortcutAction
  ask?: Question
}

export interface GlobalTransaction extends TransactionBase {
  run: (answer: string) => void
}

export interface TaskTransaction extends TransactionBase {
  runOn: (task: Task, answer: string) => void
}
