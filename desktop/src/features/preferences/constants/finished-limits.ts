import type { FinishedLimit } from "@/types/bindings/preferences"

interface FinishedLimitOption {
  value: FinishedLimit
  label: string
  code: string
  action: string
}

export const FINISHED_LIMITS: FinishedLimitOption[] = [
  {
    value: "day",
    label: "Past day",
    code: "VI50",
    action: "Show finished tasks of the past day",
  },
  {
    value: "week",
    label: "Past week",
    code: "VI51",
    action: "Show finished tasks of the past week",
  },
  {
    value: "month",
    label: "Past month",
    code: "VI52",
    action: "Show finished tasks of the past month",
  },
  {
    value: "all",
    label: "All",
    code: "VI53",
    action: "Show all finished tasks",
  },
  {
    value: "none",
    label: "None",
    code: "VI54",
    action: "Hide finished tasks",
  },
]
