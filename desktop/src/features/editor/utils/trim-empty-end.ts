const EMPTY_END = /(?:\s*&nbsp;)+\s*$/

export function trimEmptyEnd(markdown: string): string {
  return markdown.replace(EMPTY_END, "").trimEnd()
}
