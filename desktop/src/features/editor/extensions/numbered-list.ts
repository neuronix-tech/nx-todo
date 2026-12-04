import { OrderedList } from "@tiptap/extension-list"

export const NumberedList = OrderedList.extend({
  markdownTokenizer: {
    name: "orderedList",
    level: "block",
    start: () => -1,
    tokenize: () => undefined,
  },
  parseMarkdown: (token, helpers) =>
    token.ordered
      ? helpers.createNode(
          "orderedList",
          { start: token.start || 1 },
          helpers.parseChildren(token.items ?? [])
        )
      : [],
})
