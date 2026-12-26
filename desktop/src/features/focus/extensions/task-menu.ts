import { Extension } from "@tiptap/core"
import { PluginKey } from "@tiptap/pm/state"
import { Suggestion } from "@tiptap/suggestion"

import { renderSuggestions } from "@/features/editor/utils/render-suggestions"
import { TaskMenuList } from "@/features/focus/components/menus/task-menu-list"
import type { TaskChoice } from "@/features/focus/types/task-choice"

export const TaskMenu = Extension.create({
  name: "taskMenu",
  addProseMirrorPlugins() {
    return [
      Suggestion<TaskChoice, TaskChoice>({
        pluginKey: new PluginKey("taskMenu"),
        editor: this.editor,
        char: "@",
        allowSpaces: true,
        allow: ({ editor }) =>
          !editor.isActive("codeBlock") && !editor.isActive("code"),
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
