import type { TextField } from "@/features/tasks/types/text-field"
import type { TaskChange } from "@/types/bindings/tasks"

export type PropertyChange = Exclude<TaskChange, { field: TextField }>
