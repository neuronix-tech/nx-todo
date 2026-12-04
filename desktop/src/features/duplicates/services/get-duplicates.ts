import type { PossibleDuplicate } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function getDuplicates(): Promise<PossibleDuplicate[]> {
  return runCommand("list_duplicates")
}
