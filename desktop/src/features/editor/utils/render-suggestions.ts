import type { ComponentType, Ref } from "react"
import { ReactRenderer } from "@tiptap/react"
import type { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion"

import type { SuggestionHandle } from "@/features/editor/types/suggestion-handle"

type SuggestionMenu<TItem, TChoice> = ComponentType<
  SuggestionProps<TItem, TChoice> & { ref?: Ref<SuggestionHandle> }
>

export function renderSuggestions<TItem, TChoice>(
  Menu: SuggestionMenu<TItem, TChoice>
): SuggestionOptions<TItem, TChoice>["render"] {
  return () => {
    let list: ReactRenderer<
      SuggestionHandle,
      SuggestionProps<TItem, TChoice>
    > | null = null
    let unmount: (() => void) | null = null
    return {
      onStart: (props) => {
        list = new ReactRenderer(Menu, {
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
  }
}
