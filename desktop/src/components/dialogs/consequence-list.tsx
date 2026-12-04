import type { Consequence } from "@/store/confirm/confirm-store"

import { TruncatedText } from "@/components/data-display/truncated-text"

export function ConsequenceList({
  consequences,
}: {
  consequences: Consequence[]
}) {
  return (
    <ul
      aria-label="What happens"
      className="flex max-h-60 min-w-0 flex-col gap-3 overflow-y-auto rounded-md border bg-muted/30 p-3 text-xs/relaxed"
    >
      {consequences.map(({ id, icon, title, text }) => (
        <li key={id} className="flex min-w-0 gap-2.5 [&>svg]:mt-0.5">
          {icon}
          <div className="flex min-w-0 flex-col">
            {title && <TruncatedText text={title} className="font-medium" />}
            <span className="text-muted-foreground">{text}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
