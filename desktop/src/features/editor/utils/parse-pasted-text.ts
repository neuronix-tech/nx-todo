import type { Editor } from "@tiptap/core"
import { Fragment, Slice } from "@tiptap/pm/model"

function parsePlainText(editor: Editor, text: string): Slice {
  const { paragraph } = editor.schema.nodes
  if (!paragraph) return Slice.empty
  const lines = text
    .split(/\r?\n/)
    .map((line) =>
      paragraph.create(null, line ? editor.schema.text(line) : null)
    )
  return Slice.maxOpen(Fragment.from(lines))
}

export function parsePastedText(
  editor: Editor,
  text: string,
  isPlain: boolean
): Slice {
  const content = isPlain ? undefined : editor.markdown?.parse(text)
  return content
    ? Slice.maxOpen(editor.schema.nodeFromJSON(content).content)
    : parsePlainText(editor, text)
}
