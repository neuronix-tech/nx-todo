import { Details } from "@tiptap/extension-details"

const MARKER = "+++"
const BLOCK = /^\+{3}[ \t]+([^\n]+)\n([\s\S]*?)\n[ \t]*\+{3}[ \t]*(?:\n+|$)/

export const Collapsible = Details.extend({
  markdownTokenName: "collapsible",
  markdownTokenizer: {
    name: "collapsible",
    level: "block",
    start: (source) => source.search(/^\+{3}[ \t]+\S/m),
    tokenize: (source, _tokens, lexer) => {
      const match = BLOCK.exec(source)
      if (!match) return undefined
      const [raw, title = "", content = ""] = match
      return {
        type: "collapsible",
        raw,
        title,
        summary: lexer.inlineTokens(title.trim()),
        tokens: lexer.blockTokens(content.trim()),
      }
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode("details", {}, [
      helpers.createNode(
        "detailsSummary",
        {},
        helpers.parseInline(token.summary ?? [])
      ),
      helpers.createNode(
        "detailsContent",
        {},
        helpers.parseChildren(token.tokens ?? [])
      ),
    ]),
  renderMarkdown: (node, helpers) => {
    const [summary, content] = node.content ?? []
    const title = helpers.renderChildren(summary?.content ?? []).trim()
    const body = helpers.renderChildren(content?.content ?? [], "\n\n").trim()
    return `${MARKER} ${title || "Details"}\n\n${body}\n\n${MARKER}`
  },
})
