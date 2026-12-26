import { NodeSelection, type Selection } from "@tiptap/pm/state"

export function findMention(selection: Selection, name: string): string | null {
  if (selection instanceof NodeSelection && selection.node.type.name === name) {
    return String(selection.node.attrs.taskId)
  }
  const line = selection.$from.parent.children
  const mention = line.find((node) => node.type.name === name)
  return mention ? String(mention.attrs.taskId) : null
}
