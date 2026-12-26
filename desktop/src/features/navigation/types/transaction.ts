import type { ReactNode } from "react"

import type { PickerOption } from "@/components/forms/option-list"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { Task } from "@/types/bindings/tasks"

export interface Question {
  placeholder: string
  options?: PickerOption[]
  suggest?: (text: string) => PickerOption[]
}

interface TransactionBase {
  code: string
  title: string
  area: string
  icon: ReactNode
  keywords?: string
  shortcut?: ShortcutAction
  globalKeys?: string
}

export interface GlobalTransaction extends TransactionBase {
  ask?: Question
  run: (answer: string) => void
}

export interface TaskTransaction extends TransactionBase {
  ask?: Question | ((task: Task) => Question)
  onlyOne?: string
  runOn: (tasks: Task[], answer: string) => void
}
