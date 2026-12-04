import type { TaskSource } from "@/types/bindings/tasks"

export const SOURCES: { value: TaskSource; label: string }[] = [
  { value: "orca", label: "Orca" },
  { value: "linear", label: "Linear" },
  { value: "manual", label: "Manual" },
]
