import { Extension } from "@tiptap/core"

export const CheckItem = Extension.create({
  name: "checkItem",
  priority: 1000,
  addKeyboardShortcuts: () => ({
    "Meta-Shift-Enter": ({ editor }) => {
      if (!editor.isActive("taskItem")) {
        return editor.chain().focus().toggleTaskList().run()
      }
      const { checked } = editor.getAttributes("taskItem")
      return editor.commands.updateAttributes("taskItem", { checked: !checked })
    },
  }),
})
