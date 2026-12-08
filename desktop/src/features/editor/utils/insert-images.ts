import type { Editor } from "@tiptap/core"

import { addImage } from "@/features/editor/services/add-image"
import type { DropPlace } from "@/features/editor/utils/drop-place"

import { errorToast } from "@/components/feedback/form-toast"

const IMAGE_LINE_SIZE = 3

interface AddedImage {
  src: string
  alt: string
}

function imageLines(images: AddedImage[]) {
  return images.map((attrs) => ({
    type: "paragraph",
    content: [{ type: "image", attrs }],
  }))
}

function cursorPlace(editor: Editor): DropPlace {
  const { $from } = editor.state.selection
  if (!$from.parent.isTextblock || $from.depth === 0) {
    return { pos: $from.pos, intoEmptyLine: false }
  }
  if ($from.parent.content.size === 0) {
    return { pos: $from.before(), intoEmptyLine: true }
  }
  return { pos: $from.after(), intoEmptyLine: false }
}

function placeImages(editor: Editor, images: AddedImage[], place: DropPlace) {
  const size = editor.state.doc.content.size
  const pos = Math.min(place.pos, size)
  const end = place.intoEmptyLine ? Math.min(pos + 2, size) : pos
  const afterLastImage = pos + images.length * IMAGE_LINE_SIZE - 1
  editor
    .chain()
    .insertContentAt({ from: pos, to: end }, imageLines(images), {
      updateSelection: false,
    })
    .setTextSelection(afterLastImage)
    .focus()
    .run()
}

async function upload(files: File[]): Promise<AddedImage[]> {
  const added: AddedImage[] = []
  for (const file of files) {
    try {
      added.push({ src: await addImage(file), alt: file.name })
    } catch (error) {
      errorToast(
        error instanceof Error ? error.message : "The image was not added."
      )
    }
  }
  return added
}

export async function insertImages(
  editor: Editor,
  files: File[],
  place?: DropPlace
) {
  const target = place ?? cursorPlace(editor)
  const images = await upload(files)
  if (editor.isDestroyed || images.length === 0) return
  placeImages(editor, images, target)
}
