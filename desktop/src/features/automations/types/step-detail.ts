import type { ReactNode } from "react"

import type { ValueKind } from "@/features/automations/constants/steps"
import type { PickerOption } from "@/components/forms/option-list"
import type { Provider } from "@/types/bindings/integrations"

export interface StepDetail {
  kind: string
  label: string
  valueKind: ValueKind | null
  provider?: Provider
  appLabel?: string
  icon?: ReactNode
  options?: PickerOption[]
}
