export function looksLikeLink(text: string): boolean {
  const value = text.trim()
  return (
    /^(\/|~|[a-z][a-z0-9+.-]*:\/\/|mailto:)/i.test(value) ||
    /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(value) ||
    /^\+?[\d\s()-]{10,}$/.test(value)
  )
}
