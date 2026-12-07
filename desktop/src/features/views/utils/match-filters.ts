const ALL_WORD = "all"
const SMALL_WORDS = [
  ALL_WORD,
  "and",
  "everything",
  "for",
  "from",
  "in",
  "is",
  "my",
  "of",
  "on",
  "show",
  "task",
  "tasks",
  "that",
  "the",
  "what",
  "which",
  "with",
]
const LONGEST_NAME = 5
const BEST_PER_PHRASE = 3
const MIN_PREFIX = 2
const MAX_MATCHES = 5
const CLOSE_TO_BEST = 0.9

interface FilterMatch<Choice> {
  choices: Choice[]
  score: number
}

function tokenize(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
}

function scorePhrase(typed: string[], label: string): number {
  const words = tokenize(label)
  const last = typed.length - 1
  for (let start = 0; start + typed.length <= words.length; start++) {
    const matched = words.slice(start, start + typed.length)
    const isWhole = matched.every((word, index) => word === typed[index])
    const isPrefix = matched.every((word, index) => {
      const text = typed[index] ?? ""
      return index === last && text.length >= MIN_PREFIX
        ? word.startsWith(text)
        : word === text
    })
    if (!isPrefix) continue
    const base = isWhole ? 0.95 : 0.85
    if (isWhole && typed.length === words.length) return 1
    return start === 0 ? base : base - 0.15
  }
  return scoreJoined(typed.join(""), words)
}

function scoreJoined(typed: string, words: string[]): number {
  for (let start = 0; start < words.length; start++) {
    for (let end = start + 1; end <= words.length; end++) {
      const joined = words.slice(start, end).join("")
      const isWhole = joined === typed
      const isPrefix = typed.length >= MIN_PREFIX && joined.startsWith(typed)
      if (!isWhole && !isPrefix) continue
      const base = isWhole ? 0.95 : 0.85
      if (isWhole && start === 0 && end === words.length) return 1
      return start === 0 ? base : base - 0.15
    }
  }
  return 0
}

function combine<Choice extends { label: string }>(
  typed: string[],
  choices: Choice[]
): FilterMatch<Choice>[] {
  if (typed.length === 0) return [{ choices: [], score: 1 }]
  const found: FilterMatch<Choice>[] = []
  for (
    let length = Math.min(typed.length, LONGEST_NAME);
    length > 0;
    length--
  ) {
    const phrase = typed.slice(0, length)
    const candidates = choices
      .map((choice) => ({ choice, score: scorePhrase(phrase, choice.label) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, BEST_PER_PHRASE)
    for (const { choice, score } of candidates) {
      const rest = choices.filter((other) => other !== choice)
      for (const match of combine(typed.slice(length), rest)) {
        found.push({
          choices: [choice, ...match.choices],
          score: score * match.score,
        })
      }
    }
  }
  return found
}

export function matchFilters<Choice extends { label: string }>(
  search: string,
  choices: Choice[]
): FilterMatch<Choice>[] {
  const words = tokenize(search)
  const typed = words.filter((word) => !SMALL_WORDS.includes(word))
  if (typed.length === 0 && words.includes(ALL_WORD)) {
    return [{ choices: [], score: 1 }]
  }
  if (typed.length === 0 || typed.length > LONGEST_NAME * 2) return []
  const matches = combine(typed, choices).sort(
    (a, b) => b.score - a.score || a.choices.length - b.choices.length
  )
  const best = matches[0]?.score ?? 0
  return matches
    .filter(({ score }) => score >= best * CLOSE_TO_BEST)
    .slice(0, MAX_MATCHES)
}
