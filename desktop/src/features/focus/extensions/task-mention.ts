import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import { TaskMentionView } from "@/features/focus/components/nodes/task-mention-view"
import { TASK_ADDRESS } from "@/features/focus/constants/task-address"
import { findMention } from "@/features/focus/utils/find-mention"

const MENTION = /^\[((?:\\.|[^\]\\\n])*)\]\(nx-todo:task\/([\w-]+)\)/
const MENTION_START = /\[(?:\\.|[^\]\\\n])*\]\(nx-todo:task\//

interface TaskMentionOptions {
  onOpen: (taskId: string) => void
}

export const TaskMention = Node.create<TaskMentionOptions>({
  name: "taskMention",
  priority: 1000,
  group: "inline",
  inline: true,
  atom: true,
  addOptions: () => ({ onOpen: () => undefined }),
  addAttributes: () => ({
    taskId: {
      default: "",
      parseHTML: (element) => element.getAttribute("data-task-mention"),
      renderHTML: ({ taskId }) => ({ "data-task-mention": taskId }),
    },
    title: {
      default: "",
      parseHTML: (element) => element.textContent,
      rendered: false,
    },
  }),
  parseHTML: () => [{ tag: "span[data-task-mention]" }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes),
    String(node.attrs.title),
  ],
  renderText: ({ node }) => String(node.attrs.title),
  addNodeView: () => ReactNodeViewRenderer(TaskMentionView, { as: "span" }),
  addKeyboardShortcuts() {
    return {
      "Meta-Enter": ({ editor }) => {
        const taskId = findMention(editor.state.selection, this.name)
        if (taskId) this.options.onOpen(taskId)
        return true
      },
    }
  },
  markdownTokenizer: {
    name: "taskMention",
    level: "inline",
    start: (source) => source.search(MENTION_START),
    tokenize: (source) => {
      const match = MENTION.exec(source)
      if (!match) return undefined
      const [raw, title = "", taskId = ""] = match
      return {
        type: "taskMention",
        raw,
        taskId,
        title: title.replace(/\\(.)/g, "$1"),
      }
    },
  },
  parseMarkdown: (token, helpers) =>
    helpers.createNode("taskMention", {
      taskId: token.taskId,
      title: token.title,
    }),
  renderMarkdown: (node) => {
    const title = String(node.attrs?.title).replace(/[\\[\]]/g, "\\$&")
    return `[${title}](${TASK_ADDRESS}${node.attrs?.taskId})`
  },
})
