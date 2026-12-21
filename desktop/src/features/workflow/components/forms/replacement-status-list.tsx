import { STATUS_CATEGORIES } from "@/features/workflow/constants/status-categories"
import { useStatusTaskCounts } from "@/features/workflow/hooks/use-status-task-counts"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { countOf } from "@/lib/format/count-of"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import { IconCheck } from "@tabler/icons-react"

interface ReplacementStatusListProps {
  deletedId: string
  value: string
  onChange: (statusId: string) => void
}

export function ReplacementStatusList({
  deletedId,
  value,
  onChange,
}: ReplacementStatusListProps) {
  const { data: statuses = [] } = useStatuses()
  const taskCounts = useStatusTaskCounts()
  const others = statuses.filter(({ id }) => id !== deletedId)

  return (
    <div
      role="radiogroup"
      aria-label="Where its tasks go"
      className="max-h-[60vh] divide-y overflow-y-auto rounded-lg border bg-card"
    >
      {STATUS_CATEGORIES.map(({ value: category, label }) => {
        const shown = others.filter((status) => status.category === category)
        if (shown.length === 0) return null
        return (
          <div key={category} role="group" aria-label={label}>
            <h3 className="flex h-8 items-center bg-muted/60 px-3 text-xs font-medium text-muted-foreground">
              {label}
            </h3>
            <div className="divide-y">
              {shown.map((status) => (
                <label
                  key={status.id}
                  className="flex h-9 cursor-pointer items-center gap-2.5 px-3 text-xs has-checked:bg-row-selected has-focus-visible:ring-2 has-focus-visible:ring-ring/30 has-focus-visible:ring-inset"
                >
                  <input
                    type="radio"
                    name="replacement-status"
                    value={status.id}
                    checked={status.id === value}
                    autoFocus={status.id === value}
                    className="sr-only"
                    onChange={(event) => {
                      event.currentTarget.focus()
                      onChange(status.id)
                    }}
                  />
                  <StatusIcon status={status} className="size-4" />
                  <TruncatedText text={status.name} className="font-medium" />
                  <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
                    {countOf(taskCounts.get(status.id) ?? 0, "tasks")}
                  </span>
                  <IconCheck
                    aria-hidden
                    className={
                      status.id === value
                        ? "size-3.5 shrink-0"
                        : "invisible size-3.5 shrink-0"
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
