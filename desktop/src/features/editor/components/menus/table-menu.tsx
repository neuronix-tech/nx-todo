import type { Editor } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"

import { MenuButton } from "@/features/editor/components/menus/menu-button"
import {
  IconColumnInsertRight,
  IconColumnRemove,
  IconRowInsertBottom,
  IconRowRemove,
  IconTrash,
} from "@tabler/icons-react"

function findTable(editor: Editor): HTMLElement | null {
  const { node } = editor.view.domAtPos(editor.state.selection.from)
  const element = node instanceof HTMLElement ? node : node.parentElement
  return element?.closest("table") ?? null
}

export function TableMenu({ editor }: { editor: Editor }) {
  return (
    <BubbleMenu
      editor={editor}
      pluginKey="tableMenu"
      options={{ placement: "top-start" }}
      getReferencedVirtualElement={() => findTable(editor)}
      shouldShow={({ editor: current, state }) =>
        state.selection.empty && current.isActive("table")
      }
      className="z-40 flex items-center gap-0.5 rounded-lg border bg-popover p-1 shadow-md"
    >
      <MenuButton
        label="Add row"
        icon={IconRowInsertBottom}
        onPress={() => editor.chain().focus().addRowAfter().run()}
      />
      <MenuButton
        label="Add column"
        icon={IconColumnInsertRight}
        onPress={() => editor.chain().focus().addColumnAfter().run()}
      />
      <MenuButton
        label="Delete row"
        icon={IconRowRemove}
        onPress={() => editor.chain().focus().deleteRow().run()}
      />
      <MenuButton
        label="Delete column"
        icon={IconColumnRemove}
        onPress={() => editor.chain().focus().deleteColumn().run()}
      />
      <MenuButton
        label="Delete table"
        icon={IconTrash}
        onPress={() => editor.chain().focus().deleteTable().run()}
      />
    </BubbleMenu>
  )
}
