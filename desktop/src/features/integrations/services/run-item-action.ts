import { runCommand } from "@/services/desktop/run-command"

interface ItemActionInput {
  resourceId: string
  key: string
  value: string
}

export function runItemAction(input: ItemActionInput): Promise<void> {
  return runCommand("run_item_action", { ...input })
}
