import { Node } from "@tiptap/core"

const BLOCK = /^> ?\[!(\w+)\][ \t]*\n((?:>[^\n]*(?:\n|$))+)/

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return {
      kind: {
        default: "NOTE",
        parseHTML: (element) =>
          element.getAttribute("data-kind")?.toUpperCase(),
        renderHTML: ({ kind }) => ({
          "data-kind": String(kind).toLowerCase(),
        }),
      },
    }
  },
  parseHTML: () => [{ tag: 'div[data-type="callout"]' }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    { "data-type": "callout", ...HTMLAttributes },
    0,
  ],
  markdownTokenizer: {
    name: "callout",
    level: "block",
    start: (source) => source.search(/^> ?\[!\w+\]/m),
    tokenize: (source, _tokens, lexer) => {
      const match = BLOCK.exec(source)
      if (!match) return undefined
      const [raw, kind = "NOTE", quoted = ""] = match
      return {
        type: "callout",
        raw,
        kind: kind.toUpperCase(),
        tokens: lexer.blockTokens(quoted.replace(/^> ?/gm, "").trim()),
      }
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode(
      "callout",
      { kind: token.kind },
      helpers.parseChildren(token.tokens ?? [])
    ),
  renderMarkdown: (node, helpers) => {
    const lines = helpers
      .renderChildren(node.content ?? [], "\n\n")
      .trim()
      .split("\n")
      .map((line) => `> ${line}`.trimEnd())
    return [`> [!${node.attrs?.kind}]`, ...lines].join("\n")
  },
})
