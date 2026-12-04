import { formatRelativeTime } from "@/lib/format/dates"
import type { AutomationRun } from "@/types/bindings/automations"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"

interface RunRowProps {
  run: AutomationRun
  automationName: string
}

export function RunRow({ run, automationName }: RunRowProps) {
  return (
    <li className="flex h-9 items-center gap-3 px-4 text-xs">
      <ToneDot color={run.isSuccess ? "emerald" : "red"} />
      <span className="shrink-0 font-medium">{automationName}</span>
      <TruncatedText text={run.taskTitle} className="text-muted-foreground" />
      {!run.isSuccess && (
        <TruncatedText text={run.message} className="text-destructive" />
      )}
      <time className="ml-auto shrink-0 text-muted-foreground">
        {formatRelativeTime(run.createdAt)}
      </time>
    </li>
  )
}
