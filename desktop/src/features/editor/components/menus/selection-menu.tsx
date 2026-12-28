import { useState } from "react"
import { limitShift } from "@floating-ui/dom"
import { useEditorState, type Editor } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"

import { LinkForm } from "@/features/editor/components/menus/link-form"
import { MenuButton } from "@/features/editor/components/menus/menu-button"
import {
  IconBold,
  IconCode,
  IconH2,
  IconItalic,
  IconLink,
  IconList,
  IconListCheck,
  IconStrikethrough,
} from "@tabler/icons-react"

const KEEP_IN_VIEW = {
  crossAxis: true,
  padding: { top: 8, bottom: 16 },
  limiter: limitShift({ mainAxis: false }),
}

export function SelectionMenu({ editor }: { editor: Editor }) {
  const [isLinking, setLinking] = useState(false)
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      link: current.isActive("link"),
      heading: current.isActive("heading", { level: 2 }),
      list: current.isActive("bulletList"),
      checklist: current.isActive("taskList"),
    }),
  })

  return (
    <BubbleMenu
      editor={editor}
      pluginKey="selectionMenu"
      updateDelay={100}
      options={{
        placement: "top-start",
        shift: KEEP_IN_VIEW,
        onHide: () => setLinking(false),
      }}
      shouldShow={({ editor: current, state }) =>
        !state.selection.empty &&
        current.isEditable &&
        !current.isActive("image") &&
        !current.isActive("codeBlock") &&
        state.doc
          .textBetween(state.selection.from, state.selection.to, " ")
          .trim() !== ""
      }
      className="z-40 flex items-center gap-0.5 rounded-lg border bg-popover p-1 shadow-md"
    >
      {isLinking ? (
        <LinkForm editor={editor} onDone={() => setLinking(false)} />
      ) : (
        <>
          <MenuButton
            label="Bold"
            shortcut="⌘B"
            icon={IconBold}
            isActive={active.bold}
            onPress={() => editor.chain().focus().toggleBold().run()}
          />
          <MenuButton
            label="Italic"
            shortcut="⌘I"
            icon={IconItalic}
            isActive={active.italic}
            onPress={() => editor.chain().focus().toggleItalic().run()}
          />
          <MenuButton
            label="Strikethrough"
            shortcut="⌘⇧S"
            icon={IconStrikethrough}
            isActive={active.strike}
            onPress={() => editor.chain().focus().toggleStrike().run()}
          />
          <MenuButton
            label="Code"
            shortcut="⌘E"
            icon={IconCode}
            isActive={active.code}
            onPress={() => editor.chain().focus().toggleCode().run()}
          />
          <MenuButton
            label="Link"
            icon={IconLink}
            isActive={active.link}
            onPress={() => setLinking(true)}
          />
          <MenuButton
            label="Heading"
            icon={IconH2}
            isActive={active.heading}
            onPress={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          />
          <MenuButton
            label="Bulleted list"
            icon={IconList}
            isActive={active.list}
            onPress={() => editor.chain().focus().toggleBulletList().run()}
          />
          <MenuButton
            label="Checklist"
            icon={IconListCheck}
            isActive={active.checklist}
            onPress={() => editor.chain().focus().toggleTaskList().run()}
          />
        </>
      )}
    </BubbleMenu>
  )
}
