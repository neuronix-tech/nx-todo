import type { NewItem } from "@/types/bindings/integrations"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { ChoiceRow } from "@/features/integrations/components/review/choice-row"

interface NewItemRowProps {
  item: NewItem
  status: Status | undefined
  isChosen: boolean
  onChange: (isChosen: boolean) => void
}

export function NewItemRow({
  item,
  status,
  isChosen,
  onChange,
}: NewItemRowProps) {
  return (
    <ChoiceRow
      label={item.title}
      isChosen={isChosen}
      onChange={onChange}
      className="pl-12"
    >
      <span className="min-w-0 truncate">{item.title}</span>
      {item.detail !== item.group && (
        <span className="min-w-0 shrink-[2] truncate text-muted-foreground">
          {item.detail}
        </span>
      )}
      <span className="ml-auto flex max-w-40 shrink-0 items-center gap-1.5 text-muted-foreground">
        {item.joins === null ? (
          <>
            <ToneDot color={status?.color ?? "zinc"} />
            {status?.name}
          </>
        ) : (
          <span className="truncate">Joins {item.joins}</span>
        )}
      </span>
    </ChoiceRow>
  )
}
