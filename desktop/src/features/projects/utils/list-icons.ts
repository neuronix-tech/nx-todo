import { PROJECT_EMOJIS } from "@/features/projects/constants/project-emojis"
import { PROJECT_SYMBOLS } from "@/features/projects/constants/project-symbols"
import { matchScore } from "@/lib/search/match-score"
import type { ProjectIcon } from "@/types/bindings/projects"

const EMOJI = /^\p{Extended_Pictographic}/u
const MAX_LETTERS = 2

function readTyped(search: string, tone: string): ProjectIcon[] {
  const typed = search.trim()
  if (EMOJI.test(typed)) return [{ kind: "emoji", value: typed, tone }]
  const isShort = /^[\p{L}\p{N}]+$/u.test(typed) && typed.length <= MAX_LETTERS
  return isShort ? [{ kind: "letters", value: typed, tone }] : []
}

export function listIcons(search: string, tone: string): ProjectIcon[] {
  const symbols = Object.entries(PROJECT_SYMBOLS)
    .filter(([name, { words }]) => matchScore(`${name} ${words}`, search))
    .map(([value]): ProjectIcon => ({ kind: "symbol", value, tone }))
  const emojis = Object.entries(PROJECT_EMOJIS)
    .filter(([, words]) => matchScore(words, search))
    .map(([value]): ProjectIcon => ({ kind: "emoji", value, tone }))
  return [...readTyped(search, tone), ...symbols, ...emojis]
}
