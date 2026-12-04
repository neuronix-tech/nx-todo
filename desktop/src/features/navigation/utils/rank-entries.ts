import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import { scoreText } from "@/lib/search/score-text"

const STRONG_SCORE = 0.6
const WEAK_RATIO = 0.7

type Rankable = Pick<
  PaletteEntry,
  "title" | "context" | "keywords" | "code" | "score"
>

function scoreEntry(entry: Rankable, search: string): number {
  if (entry.score !== undefined) return entry.score
  const typed = search.replace(/\s/g, "").toLowerCase()
  const code = entry.code?.toLowerCase()
  if (code && typed === code) return 1
  if (code && typed.length >= 2 && code.startsWith(typed)) return 0.8
  return Math.max(
    scoreText(search, entry.title) * 0.9,
    scoreText(search, [entry.title, entry.context, entry.keywords].join(" ")) *
      0.6
  )
}

export function rankEntries<Entry extends PaletteEntry>(
  entries: Entry[],
  search: string
): { group: string; entries: Entry[] }[] {
  const scored = entries
    .filter((entry) => search.trim() !== "" || !entry.isOnlyForSearch)
    .map((entry) => ({
      entry,
      score: search.trim() === "" ? 1 : scoreEntry(entry, search),
    }))
  const best = Math.max(0, ...scored.map(({ score }) => score))
  const floor = best >= STRONG_SCORE ? best * WEAK_RATIO : 0
  const groups = new Map<string, Entry[]>()
  scored
    .filter(({ score }) => score > 0 && score >= floor)
    .sort((a, b) => b.score - a.score)
    .forEach(({ entry }) =>
      groups.set(entry.group, [...(groups.get(entry.group) ?? []), entry])
    )
  return [...groups].map(([group, ranked]) => ({ group, entries: ranked }))
}
