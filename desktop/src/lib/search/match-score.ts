function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}

export function matchScore(text: string, search: string): number {
  const haystack = normalize(text)
  const terms = normalize(search).split(/\s+/).filter(Boolean)
  if (!terms.every((term) => haystack.includes(term))) return 0
  const startsWord = terms.every((term) => ` ${haystack}`.includes(` ${term}`))
  return startsWord ? 1 : 0.5
}
