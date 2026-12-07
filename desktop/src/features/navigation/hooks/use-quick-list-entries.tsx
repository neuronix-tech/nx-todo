import { useQuickLists } from "@/features/navigation/hooks/use-quick-lists"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import { countOf } from "@/lib/format/count-of"

import { IconInbox } from "@tabler/icons-react"

const EXACT_TITLE = 0.95
const ALL_TASKS = "All tasks"

export function useQuickListEntries(
  search: string,
  onRun: (action: () => void) => void
): PaletteEntry[] {
  const findLists = useQuickLists()

  return findLists(search)
    .filter(
      ({ choices }) => choices.length > 1 || choices[0]?.key !== "projectIds"
    )
    .map(({ choices, score, count, open }) => ({
      id: `show ${choices.map(({ key, value }) => key + value).join(" ")}`,
      group: "Show",
      icon:
        choices.length === 0 ? (
          <IconInbox />
        ) : (
          <span className="flex shrink-0 items-center gap-1.5">
            {choices.map(({ key, value, icon }) => (
              <span key={key + value} className="flex items-center">
                {icon}
              </span>
            ))}
          </span>
        ),
      title:
        choices.length === 0
          ? ALL_TASKS
          : choices.map(({ label }) => label).join(" · "),
      context: countOf(count, "tasks"),
      score: score * (choices.length === 1 ? 0.9 : EXACT_TITLE),
      select: () => onRun(open),
    }))
}
