import { EditorContent, useEditorState } from "@tiptap/react"

import { useEditorDraft } from "@/features/editor/hooks/use-editor-draft"
import { useMarkdownEditor } from "@/features/editor/hooks/use-markdown-editor"
import { CheckItem } from "@/features/focus/extensions/check-item"
import { TaskMention } from "@/features/focus/extensions/task-mention"
import { TaskMenu } from "@/features/focus/extensions/task-menu"
import { useFocusOnOpen } from "@/features/focus/hooks/use-focus-on-open"
import { useTaskLookup } from "@/features/focus/hooks/use-task-lookup"
import { useSaveFocusList } from "@/features/focus/queries/use-save-focus-list"
import { findMention } from "@/features/focus/utils/find-mention"
import { openTaskFromPanel } from "@/features/panels/services/open-task-from-panel"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { SelectionMenu } from "@/features/editor/components/menus/selection-menu"
import { TableMenu } from "@/features/editor/components/menus/table-menu"
import { FocusFooter } from "@/features/focus/components/layout/focus-footer"

export function FocusEditor({ text }: { text: string }) {
  const { mutate: save, isPending, isError } = useSaveFocusList()
  const { mutate: openTask } = useDesktopMutation(openTaskFromPanel)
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

  const lineTask = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      findMention(current.state.selection, TaskMention.name),
  })

  useFocusOnOpen(editor)

  return (
    <>
      <EditorContent
        editor={editor}
        className="relative flex min-h-40 flex-1 flex-col overflow-y-auto px-4 py-3 [&_.markdown]:flex-auto"
      />
      <SelectionMenu editor={editor} />
      <TableMenu editor={editor} />
      <FocusFooter canOpenTask={lineTask !== null && hasTask(lineTask)} />
    </>
  )
}
