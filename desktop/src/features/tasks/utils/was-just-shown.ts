const IGNORED_AFTER_OPENING_MS = 400

export function wasJustShown(shownAt: number | null): boolean {
  return shownAt !== null && Date.now() - shownAt < IGNORED_AFTER_OPENING_MS
}
