import { useState, type FormEvent } from "react"

import { useRunItemAction } from "@/features/integrations/queries/use-run-item-action"
import { formatRelativeTime } from "@/lib/format/dates"
import type { ItemAction, ItemComment } from "@/types/bindings/integrations"
import type { Resource } from "@/types/bindings/resources"

import { MarkdownText } from "@/features/editor/components/markdown-text"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

interface ItemCommentsProps {
  resource: Resource
  action: ItemAction
  comments: ItemComment[]
}

export function ItemComments({
  resource,
  action,
  comments,
}: ItemCommentsProps) {
  const [text, setText] = useState("")
  const { mutate, isPending } = useRunItemAction(resource.id)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim() || isPending) return
    mutate({ action, value: text }, { onSuccess: () => setText("") })
  }

  return (
    <div className="flex flex-col gap-3">
      {comments.map((comment) => (
        <article key={comment.id} className="flex flex-col gap-0.5">
          <header className="flex items-center gap-2 text-xs">
            <span className="font-medium">{comment.author}</span>
            <time className="text-muted-foreground">
              {formatRelativeTime(comment.createdAt)}
            </time>
          </header>
          <MarkdownText taskId={resource.taskId} text={comment.body} />
        </article>
      ))}
      <form onSubmit={handleSubmit} className="relative">
        <Input
          aria-label={`Comment on ${resource.title}`}
          placeholder={`Comment on ${resource.title}...`}
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        {isPending && <Spinner className="absolute top-2 right-2 size-3" />}
      </form>
    </div>
  )
}
