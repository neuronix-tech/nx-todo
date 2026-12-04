import { getSchema } from "@tiptap/core"
import { MarkdownManager } from "@tiptap/markdown"
import { expect, test } from "vitest"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"

const extensions = editorExtensions({ taskId: "task", placeholder: "" })
const manager = new MarkdownManager({ extensions })
const schema = getSchema(extensions)

function rewrite(markdown: string): string {
  const content = manager.parse(markdown)
  schema.nodeFromJSON(content).check()
  return manager.serialize(content)
}

test.each([
  ["headings and marks", "## Title\n\n**Bold** and `code` and *soft*"],
  ["checklists", "- [x] Done\n- [ ] Open"],
  ["collapsible sections", "+++ Agent notes\n\nFirst\n\n- One\n- Two\n\n+++"],
  ["callouts", "> [!NOTE]\n> First\n>\n> Second"],
  ["quotes", "> Plain quote"],
  ["code blocks", "```ts\nconst a = 1\n```"],
  ["bold code", "**`code` and text**"],
  ["images between text", "One ![Screen](https://acme.com/a.png) two"],
  ["images", "![Screen](https://uploads.linear.app/a/b)"],
])("keeps %s as they were written", (_name, markdown) => {
  expect(rewrite(markdown).trim()).toBe(markdown)
})

test("keeps every item of a list that Linear aligned to the right", () => {
  const items = Array.from({ length: 12 }, (_, index) => index + 1)
  const list = items
    .map((item) => `${String(item).padStart(2)}. **Item ${item}**`)
    .join("\n")
  const result = rewrite(list)
  for (const item of items) {
    expect(result).toContain(`${item}. **Item ${item}**`)
  }
})

test("keeps text in angle brackets", () => {
  const result = rewrite("Signed by <name> on <date>")
  expect(rewrite(result)).toBe(result)
  expect(JSON.stringify(manager.parse(result))).toContain("<name> on <date>")
})

test("accepts bold text inside bold text", () => {
  expect(rewrite("**One __two__ three**").trim()).toBe("**One two three**")
})
