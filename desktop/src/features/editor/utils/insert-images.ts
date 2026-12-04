import type { Editor } from "@tiptap/core"

import { addImage } from "@/features/editor/services/add-image"

import { errorToast } from "@/components/feedback/form-toast"

export async function insertImages(editor: Editor, files: File[]) {
  for (const file of files) {
    try {
      const src = await addImage(file)
      if (editor.isDestroyed) return
      editor.chain().focus().setImage({ src, alt: file.name }).run()
    } catch (error) {
      errorToast(
        error instanceof Error ? error.message : "The image was not added."
      )
    }
  }
}
