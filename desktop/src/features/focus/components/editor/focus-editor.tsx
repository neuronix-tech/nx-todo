import { EditorContent } from "@tiptap/react"

import { useEditorDraft } from "@/features/editor/hooks/use-editor-draft"
import { useMarkdownEditor } from "@/features/editor/hooks/use-markdown-editor"
import { CheckItem } from "@/features/focus/extensions/check-item"
import { TaskMention } from "@/features/focus/extensions/task-mention"
import { TaskMenu } from "@/features/focus/extensions/task-menu"
import { useFocusOnOpen } from "@/features/focus/hooks/use-focus-on-open"
import { useTaskLookup } from "@/features/focus/hooks/use-task-lookup"
import { useSaveFocusList } from "@/features/focus/queries/use-save-focus-list"
import { openFocusTask } from "@/features/focus/services/open-focus-task"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { SelectionMenu } from "@/features/editor/components/menus/selection-menu"
import { TableMenu } from "@/features/editor/components/menus/table-menu"

export function FocusEditor({ text }: { text: string }) {
  const { mutate: save, isPending, isError } = useSaveFocusList()
  const { mutate: openTask } = useDesktopMutation(openFocusTask)
  const { hasTask, hasMatch } = useTaskLookup()

  function handleOpen(taskId: string) {
    if (hasTask(taskId)) openTask(taskId)
  }

  const editor = useMarkdownEditor({
    taskId: "",
    label: "Focus list",
    placeholder: "What are you focusing on?",
    value: text,
    extensions: [
      TaskMention.configure({ onOpen: handleOpen }),
      TaskMenu.configure({ hasMatch }),
      CheckItem,
    ],
  })
  useEditorDraft(editor, {
    value: text,
    isSaving: isPending,
    hasFailed: isError,
    onSave: save,
    onLeave: () => undefined,
  })

  useFocusOnOpen(editor)

  return (
    <>
      <EditorContent
        editor={editor}
        className="flex min-h-40 flex-1 flex-col overflow-y-auto px-4 py-3 [&_.markdown]:flex-auto"
      />
      <SelectionMenu editor={editor} />
      <TableMenu editor={editor} />
    </>
  )
}
