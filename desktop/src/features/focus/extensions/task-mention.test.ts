import { MarkdownManager } from "@tiptap/markdown"
import { expect, test } from "vitest"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"
import { TaskMention } from "@/features/focus/extensions/task-mention"

const manager = new MarkdownManager({
  extensions: [
    ...editorExtensions({ taskId: "", placeholder: "" }),
    TaskMention,
  ],
})

test.each([
  "[Fix login](nx-todo:task/a1-b2)",
  "- [ ] First [Fix login](nx-todo:task/a) then rest",
  "[Fix \\[urgent\\] login](nx-todo:task/a)",
  "A [site](https://acme.com) and [Fix login](nx-todo:task/a)",
])("keeps %s as it was written", (markdown) => {
  const content = manager.parse(markdown)
  expect(JSON.stringify(content)).toContain('"taskMention"')
  expect(manager.serialize(content).trim()).toBe(markdown)
})

test("reads the title of a task with brackets", () => {
  const content = manager.parse("[Fix \\[urgent\\] login](nx-todo:task/a)")
  expect(JSON.stringify(content)).toContain('"title":"Fix [urgent] login"')
})
