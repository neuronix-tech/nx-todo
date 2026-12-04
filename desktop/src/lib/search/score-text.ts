import { editDistance } from "@/lib/search/edit-distance"

const SMALL_WORDS = ["the", "a", "an", "my", "to", "of"]

function tokenize(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
}

function allowedTypos(length: number): number {
  if (length <= 3) return 0
  return length <= 6 ? 1 : 2
}

function scoreWord(typed: string, word: string): number {
  if (word === typed) return 1
  if (word.startsWith(typed)) return 0.9
  if (word.includes(typed)) return 0.6
  const typos = allowedTypos(typed.length)
  if (typos === 0) return 0
  const distance = Math.min(
    editDistance(typed, word, typos),
    editDistance(typed, word.slice(0, typed.length), typos)
  )
  return distance <= typos ? 0.75 - 0.15 * distance : 0
}

function dropSmallWords(words: string[]): string[] {
  const meaningful = words.filter((word) => !SMALL_WORDS.includes(word))
  return meaningful.length > 0 ? meaningful : words
}

export function scoreText(search: string, text: string): number {
  const typed = dropSmallWords(tokenize(search))
  const words = tokenize(text)
  if (typed.length === 0 || words.length === 0) return 0
  if (words.join(" ").startsWith(typed.join(" "))) return 1

  const scores = typed.map((token) =>
    Math.max(...words.map((word) => scoreWord(token, word)))
  )
  if (scores.includes(0)) return 0
  return (scores.reduce((sum, score) => sum + score, 0) / scores.length) * 0.95
}
