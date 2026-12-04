import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { IconX } from "@tabler/icons-react"

interface FilterChipProps {
  label: string
  values: string[]
  onEdit: () => void
  onRemove: () => void
}

export function FilterChip({
  label,
  values,
  onEdit,
  onRemove,
}: FilterChipProps) {
  return (
    <div className="flex h-7 items-center rounded border bg-background text-xs">
      <Hint label={`Change ${label.toLowerCase()} filter`}>
        <button
          type="button"
          aria-label={`Change ${label.toLowerCase()} filter`}
          onClick={onEdit}
          className="flex h-full items-center rounded-l hover:bg-accent"
        >
          <span className="px-2 text-muted-foreground">{label}</span>
          <TruncatedText text={values.join(", ")} className="max-w-60 pr-2" />
        </button>
      </Hint>
      <Hint label={`Clear ${label.toLowerCase()} filter`}>
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()} filter`}
          onClick={onRemove}
          className="h-full rounded-r border-l px-1.5 hover:bg-accent"
        >
          <IconX className="size-3" />
        </button>
      </Hint>
    </div>
  )
}
