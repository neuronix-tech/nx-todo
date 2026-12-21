import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import type { NewTask } from "@/types/bindings/tasks"

export interface TaskDraft {
  values: NewTask
  apps: AppChoice[]
  alarm: AlarmPlan | null
}
