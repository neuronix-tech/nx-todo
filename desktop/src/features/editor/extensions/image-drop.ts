import { Extension } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"

import { dropPlace, type DropPlace } from "@/features/editor/utils/drop-place"
import { imageFiles } from "@/features/editor/utils/image-files"
import { insertImages } from "@/features/editor/utils/insert-images"

const dropKey = new PluginKey<DropPlace | null>("imageDrop")

function hasFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes("Files") ?? false
}

function dropLine(): HTMLElement {
  const line = document.createElement("div")
  line.className = "image-drop-line"
  return line
}

function decorate(place: DropPlace | null | undefined, size: number) {
  if (!place) return []
  if (place.intoEmptyLine) {
    return [
      Decoration.node(place.pos, place.pos + 2, {
        class: "image-drop-target",
      }),
    ]
  }
  return [
    Decoration.widget(Math.min(place.pos, size), dropLine, {
      key: "image-drop-line",
      side: -1,
    }),
  ]
}

export const ImageDrop = Extension.create({
  name: "imageDrop",
  priority: 1000,
  addProseMirrorPlugins() {
    const { editor } = this
    return [
      new Plugin<DropPlace | null>({
        key: dropKey,
        state: {
          init: () => null,
          apply: (transaction, current) => {
            const next = transaction.getMeta(dropKey)
            return next === undefined ? current : next
          },
        },
        props: {
          decorations: (state) =>
            DecorationSet.create(
              state.doc,
              decorate(dropKey.getState(state), state.doc.content.size)
            ),
          handleDOMEvents: {
            dragover: (view, event) => {
              if (!hasFiles(event)) return false
              event.preventDefault()
              const place = dropPlace(view, event)
              const current = dropKey.getState(view.state)
              const isSame =
                current?.pos === place.pos &&
                current.intoEmptyLine === place.intoEmptyLine
              if (!isSame) view.dispatch(view.state.tr.setMeta(dropKey, place))
              return true
            },
            dragleave: (view, event) => {
              const next = event.relatedTarget
              if (next instanceof Node && view.dom.contains(next)) return false
              if (dropKey.getState(view.state)) {
                view.dispatch(view.state.tr.setMeta(dropKey, null))
              }
              return false
            },
          },
          handleDrop: (view, event) => {
            const images = imageFiles(event.dataTransfer)
            if (dropKey.getState(view.state)) {
              view.dispatch(view.state.tr.setMeta(dropKey, null))
            }
            if (images.length === 0) return false
            event.preventDefault()
            void insertImages(editor, images, dropPlace(view, event))
            return true
          },
        },
      }),
    ]
  },
})
