import type { Extensions } from "@tiptap/core"
import { Bold } from "@tiptap/extension-bold"
import { Code } from "@tiptap/extension-code"
import { DetailsContent, DetailsSummary } from "@tiptap/extension-details"
import { Italic } from "@tiptap/extension-italic"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TableKit } from "@tiptap/extension-table"
import { Placeholder } from "@tiptap/extensions"
import { Markdown } from "@tiptap/markdown"
import StarterKit from "@tiptap/starter-kit"

import { Callout } from "@/features/editor/extensions/callout"
import { Collapsible } from "@/features/editor/extensions/collapsible"
import { ImageDrop } from "@/features/editor/extensions/image-drop"
import { LinkOpener } from "@/features/editor/extensions/link-opener"
import { NumberedList } from "@/features/editor/extensions/numbered-list"
import { Paste } from "@/features/editor/extensions/paste"
import { SlashMenu } from "@/features/editor/extensions/slash-menu"
import { TaskImage } from "@/features/editor/extensions/task-image"
import { TextParagraph } from "@/features/editor/extensions/text-paragraph"
import { singleMark } from "@/features/editor/utils/single-mark"

interface EditorExtensionOptions {
  taskId: string
  placeholder: string
}

export function editorExtensions({
  taskId,
  placeholder,
}: EditorExtensionOptions): Extensions {
  return [
    StarterKit.configure({
      bold: false,
      code: false,
      italic: false,
      orderedList: false,
      paragraph: false,
      link: { openOnClick: false, defaultProtocol: "https" },
    }),
    TextParagraph,
    singleMark(Bold),
    Code.extend({ excludes: "" }),
    singleMark(Italic),
    NumberedList,
    TaskList,
    TaskItem.configure({ nested: true }),
    TableKit.configure({ table: { resizable: false } }),
    TaskImage.configure({ taskId }),
    Callout,
    Collapsible,
    DetailsSummary,
    DetailsContent,
    Placeholder.configure({ placeholder }),
    Markdown,
    SlashMenu,
    Paste,
    ImageDrop,
    LinkOpener,
  ]
}
