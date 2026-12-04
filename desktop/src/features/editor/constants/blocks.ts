import type { ChainedCommands, Editor } from "@tiptap/core"

import { chooseImage } from "@/features/editor/utils/choose-image"

import {
  IconCode,
  IconH1,
  IconH2,
  IconH3,
  IconLayoutNavbarCollapse,
  IconLetterT,
  IconList,
  IconListCheck,
  IconListNumbers,
  IconPhoto,
  IconQuote,
  IconSeparatorHorizontal,
  IconTable,
  type Icon,
} from "@tabler/icons-react"

export interface Block {
  label: string
  keywords: string
  icon: Icon
  apply: (chain: ChainedCommands) => ChainedCommands
  after?: (editor: Editor) => void
}

export const BLOCKS: Block[] = [
  {
    label: "Heading 1",
    keywords: "title h1",
    icon: IconH1,
    apply: (chain) => chain.setHeading({ level: 1 }),
  },
  {
    label: "Heading 2",
    keywords: "title h2",
    icon: IconH2,
    apply: (chain) => chain.setHeading({ level: 2 }),
  },
  {
    label: "Heading 3",
    keywords: "title h3",
    icon: IconH3,
    apply: (chain) => chain.setHeading({ level: 3 }),
  },
  {
    label: "Text",
    keywords: "paragraph plain",
    icon: IconLetterT,
    apply: (chain) => chain.setParagraph(),
  },
  {
    label: "Bulleted list",
    keywords: "unordered points",
    icon: IconList,
    apply: (chain) => chain.toggleBulletList(),
  },
  {
    label: "Numbered list",
    keywords: "ordered steps",
    icon: IconListNumbers,
    apply: (chain) => chain.toggleOrderedList(),
  },
  {
    label: "Checklist",
    keywords: "todo task checkbox",
    icon: IconListCheck,
    apply: (chain) => chain.toggleTaskList(),
  },
  {
    label: "Quote",
    keywords: "blockquote",
    icon: IconQuote,
    apply: (chain) => chain.toggleBlockquote(),
  },
  {
    label: "Code block",
    keywords: "snippet",
    icon: IconCode,
    apply: (chain) => chain.toggleCodeBlock(),
  },
  {
    label: "Table",
    keywords: "grid columns rows",
    icon: IconTable,
    apply: (chain) =>
      chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
  },
  {
    label: "Collapsible section",
    keywords: "details toggle fold",
    icon: IconLayoutNavbarCollapse,
    apply: (chain) => chain.setDetails(),
  },
  {
    label: "Divider",
    keywords: "line separator",
    icon: IconSeparatorHorizontal,
    apply: (chain) => chain.setHorizontalRule(),
  },
  {
    label: "Image",
    keywords: "picture screenshot photo",
    icon: IconPhoto,
    apply: (chain) => chain,
    after: chooseImage,
  },
]
