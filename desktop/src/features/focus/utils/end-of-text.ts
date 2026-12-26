import type { Node } from "@tiptap/pm/model"
import { Selection } from "@tiptap/pm/state"

export function endOfText(document: Node): Selection {
  let end: number | null = null
  document.descendants((node, position) => {
    if (node.isTextblock && node.content.size > 0) {
      end = position + node.nodeSize - 1
    }
  })
  return end === null
    ? Selection.atEnd(document)
    : Selection.near(document.resolve(end), -1)
}
