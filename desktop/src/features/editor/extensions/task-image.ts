import { Image, type ImageOptions } from "@tiptap/extension-image"
import { ReactNodeViewRenderer } from "@tiptap/react"

import { ImageView } from "@/features/editor/components/nodes/image-view"

interface TaskImageOptions extends ImageOptions {
  taskId: string
}

export const TaskImage = Image.extend<TaskImageOptions>({
  addOptions() {
    return {
      inline: true,
      allowBase64: false,
      HTMLAttributes: {},
      resize: false,
      taskId: "",
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageView, { as: "span" })
  },
})
