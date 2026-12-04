import type { Tag } from "@/types/bindings/tags"
import { runCommand } from "@/services/desktop/run-command"

export function createTag(name: string): Promise<Tag> {
  return runCommand("create_tag", { name })
}
