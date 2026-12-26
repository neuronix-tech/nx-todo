import { NodeSelection, type Selection } from "@tiptap/pm/state"

export function findMention(selection: Selection, name: string): string | null {
  if (selection instanceof NodeSelection && selection.node.type.name === name) {
    return String(selection.node.attrs.taskId)
  }
  const { parent, parentOffset } = selection.$from
  let before: string | null = null
  let after: string | null = null
  let isPastLine = false
  parent.forEach((node, offset) => {
    const isBefore = offset < parentOffset
    if (node.type.name === "hardBreak") {
      if (isBefore) before = null
      else isPastLine = true
    }
    if (node.type.name !== name || isPastLine) return
    if (isBefore) before = String(node.attrs.taskId)
    else after ??= String(node.attrs.taskId)
  })
  return before ?? after
}
