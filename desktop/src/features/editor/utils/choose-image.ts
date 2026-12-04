import type { Editor } from "@tiptap/core"

import { insertImages } from "@/features/editor/utils/insert-images"

export function chooseImage(editor: Editor) {
  const input = document.createElement("input")
  input.type = "file"
  input.accept = "image/png,image/jpeg,image/gif,image/webp"
  input.multiple = true
  input.onchange = () => void insertImages(editor, [...(input.files ?? [])])
  input.click()
}
