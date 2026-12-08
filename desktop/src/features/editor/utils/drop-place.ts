import type { EditorView } from "@tiptap/pm/view"

export interface DropPlace {
  pos: number
  intoEmptyLine: boolean
}

export function dropPlace(
  view: EditorView,
  event: { clientX: number; clientY: number }
): DropPlace {
  const { doc } = view.state
  const found = view.posAtCoords({ left: event.clientX, top: event.clientY })
  if (!found) return { pos: doc.content.size, intoEmptyLine: false }
  const $pos = doc.resolve(found.pos)
  const block = $pos.parent
  if (!block.isTextblock || $pos.depth === 0) {
    return { pos: found.pos, intoEmptyLine: false }
  }
  if (block.content.size === 0) {
    return { pos: $pos.before(), intoEmptyLine: true }
  }
  const element = view.nodeDOM($pos.before())
  const box =
    element instanceof HTMLElement ? element.getBoundingClientRect() : null
  const isUpperHalf = box !== null && event.clientY < box.top + box.height / 2
  return {
    pos: isUpperHalf ? $pos.before() : $pos.after(),
    intoEmptyLine: false,
  }
}
