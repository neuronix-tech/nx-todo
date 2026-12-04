import type { ItemDetails } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getItemDetails(resourceId: string): Promise<ItemDetails> {
  return runCommand("read_item_details", { resourceId })
}
