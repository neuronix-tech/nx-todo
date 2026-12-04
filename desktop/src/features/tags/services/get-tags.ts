import type { Tag } from "@/types/bindings/tags"
import { runCommand } from "@/services/desktop/run-command"

export function getTags(): Promise<Tag[]> {
  return runCommand("list_tags")
}
