import type {
  ListValueKind,
  ValueKind,
} from "@/features/automations/constants/steps"

export function isListValueKind(kind: ValueKind): kind is ListValueKind {
  return kind !== "script" && kind !== "text"
}
