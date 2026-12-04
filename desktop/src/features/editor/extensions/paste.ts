import { Extension } from "@tiptap/core"
import { Plugin } from "@tiptap/pm/state"

import { insertImages } from "@/features/editor/utils/insert-images"
import { parsePastedText } from "@/features/editor/utils/parse-pasted-text"

export const Paste = Extension.create({
  name: "markdownPaste",
  addProseMirrorPlugins() {
    const { editor } = this
    return [
      new Plugin({
        props: {
          handlePaste: (_view, event) => {
            const files = [...(event.clipboardData?.files ?? [])]
            const images = files.filter((file) =>
              file.type.startsWith("image/")
            )
            if (images.length === 0) return false
            void insertImages(editor, images)
            return true
          },
          clipboardTextParser: (text, _context, isPlain) =>
            parsePastedText(editor, text, isPlain),
        },
      }),
    ]
  },
})
