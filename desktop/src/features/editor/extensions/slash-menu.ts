import { Extension } from "@tiptap/core"
import { ReactRenderer } from "@tiptap/react"
import { Suggestion } from "@tiptap/suggestion"

import { SlashMenuList } from "@/features/editor/components/menus/slash-menu-list"
import type { SlashMenuHandle } from "@/features/editor/types/slash-menu-handle"
import { BLOCKS, type Block } from "@/features/editor/constants/blocks"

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
        render: () => {
          let list: ReactRenderer<SlashMenuHandle> | null = null
          let unmount: (() => void) | null = null
          return {
            onStart: (props) => {
              list = new ReactRenderer(SlashMenuList, {
                props,
                editor: props.editor,
                className: "z-50",
              })
              unmount = props.mount(list.element)
            },
            onUpdate: (props) => list?.updateProps(props),
            onKeyDown: ({ event }) => {
              if (event.key === "Escape") event.stopPropagation()
              return list?.ref?.handleKey(event.key) ?? false
            },
            onExit: () => {
              unmount?.()
              list?.destroy()
              list = null
            },
          }
        },
      }),
    ]
  },
})
