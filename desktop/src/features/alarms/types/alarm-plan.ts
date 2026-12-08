import type { AlarmInput } from "@/types/bindings/alarms"

export type AlarmPlan = Omit<AlarmInput, "taskId">
