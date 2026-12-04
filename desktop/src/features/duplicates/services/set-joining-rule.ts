import type { JoiningRule } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function setJoiningRule(
  rule: JoiningRule,
  isEnabled: boolean
): Promise<void> {
  return runCommand("set_joining_rule", { rule, isEnabled })
}
