import { countOf } from "@/lib/format/count-of"
import type { DeletedWorktrees } from "@/types/bindings/tasks"

interface Message {
  title: string
  description: string
}

function quote(titles: string[]): string {
  return titles.map((title) => `“${title}”`).join(", ")
}

export function describeKeptWorktrees({
  deleted,
  kept,
}: DeletedWorktrees): Message {
  const reasons = kept.map(({ title, reason }) => `“${title}”: ${reason}`)
  if (deleted.length > 0) reasons.push(`Deleted: ${quote(deleted)}.`)
  return {
    title:
      kept.length === 1
        ? "1 worktree was not deleted."
        : `${countOf(kept.length, "worktrees")} were not deleted.`,
    description: reasons.join(" "),
  }
}
