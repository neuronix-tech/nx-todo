import { Extension } from "@tiptap/core"
import { Suggestion } from "@tiptap/suggestion"

import { SlashMenuList } from "@/features/editor/components/menus/slash-menu-list"
import { BLOCKS, type Block } from "@/features/editor/constants/blocks"
import { renderSuggestions } from "@/features/editor/utils/render-suggestions"

function findBlocks(query: string): Block[] {
  const search = query.toLowerCase()
  return BLOCKS.filter((block) =>
    `${block.label} ${block.keywords}`.toLowerCase().includes(search)
  )
}

export const SlashMenu = Extension.create({
  name: "slashMenu",
  addProseMirrorPlugins() {
    return [
      Suggestion<Block, Block>({
        editor: this.editor,
        char: "/",
        allow: ({ editor }) =>
          !editor.isActive("codeBlock") && !editor.isActive("code"),
        items: ({ query }) => findBlocks(query),
        command: ({ editor, range, props: block }) => {
          block.apply(editor.chain().focus().deleteRange(range)).run()
          block.after?.(editor)
        },
        render: renderSuggestions(SlashMenuList),
      }),
    ]
  },
})
