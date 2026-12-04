import type { Mark } from "@tiptap/core"

export function singleMark<Options>(mark: Mark<Options>): Mark<Options> {
  return mark.extend({
    parseMarkdown: (token, helpers) => {
      const content = helpers.parseInline(token.tokens ?? []).map((node) => ({
        ...node,
        marks: node.marks?.filter((current) => current.type !== mark.name),
      }))
      return helpers.applyMark(mark.name, content)
    },
  })
}
