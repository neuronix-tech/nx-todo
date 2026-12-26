import { flip, shift } from "@floating-ui/dom"
import { Extension } from "@tiptap/core"
import { PluginKey } from "@tiptap/pm/state"
import { Suggestion } from "@tiptap/suggestion"

import { renderSuggestions } from "@/features/editor/utils/render-suggestions"
import { TaskMenuList } from "@/features/focus/components/menus/task-menu-list"
import type { TaskChoice } from "@/features/focus/types/task-choice"

const TASK_MENU_KEY = new PluginKey<{ active: boolean }>("taskMenu")

const EDGE = 20

interface TaskMenuOptions {
  hasMatch: (query: string) => boolean
}

export const TaskMenu = Extension.create<TaskMenuOptions>({
  name: "taskMenu",
  addOptions: () => ({ hasMatch: () => true }),
  addProseMirrorPlugins() {
    const { hasMatch } = this.options
    return [
      Suggestion<TaskChoice, TaskChoice>({
        pluginKey: TASK_MENU_KEY,
        editor: this.editor,
        char: "@",
        allowSpaces: true,
        flip: false,
        floatingUi: {
          middleware: [flip({ crossAxis: false }), shift({ padding: EDGE })],
        },
        allow: ({ editor, state, range }) => {
          if (editor.isActive("codeBlock") || editor.isActive("code")) {
            return false
          }
          const query = state.doc.textBetween(range.from + 1, range.to)
          return !/^\s/.test(query) && hasMatch(query)
        },
        shouldShow: ({ editor, transaction }) =>
          transaction.docChanged ||
          TASK_MENU_KEY.getState(editor.state)?.active === true,
        command: ({ editor, range, props }) => {
          editor
            .chain()
            .focus()
            .insertContentAt(range, [
              { type: "taskMention", attrs: props },
              { type: "text", text: " " },
            ])
            .run()
        },
        render: renderSuggestions(TaskMenuList),
      }),
    ]
  },
})
