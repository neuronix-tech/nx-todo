import { Paragraph } from "@tiptap/extension-paragraph"

export const TextParagraph = Paragraph.extend({
  parseMarkdown(token, helpers) {
    const [first, ...others] = token.tokens ?? []
    if (first?.type === "image" && others.length === 0) {
      return helpers.createNode("paragraph", {}, helpers.parseInline([first]))
    }
    return this.parent?.(token, helpers) ?? []
  },
})
