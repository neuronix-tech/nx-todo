import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { ItemGroup, NewItem } from "@/types/bindings/integrations"

import { ChoiceRow } from "@/features/integrations/components/review/choice-row"
import { NewItemRow } from "@/features/integrations/components/review/new-item-row"

interface GroupChoiceProps {
  group: ItemGroup
  items: NewItem[]
  isChosen: boolean
  leftOut: Set<string>
  onChoose: (isChosen: boolean) => void
  onLeaveOut: (id: string, isLeftOut: boolean) => void
}

export function GroupChoice({
  group,
  items,
  isChosen,
  leftOut,
  onChoose,
  onLeaveOut,
}: GroupChoiceProps) {
  const { data: statuses = [] } = useStatuses()

  return (
    <li>
      <ChoiceRow label={group.name} isChosen={isChosen} onChange={onChoose}>
        <span className="min-w-0 truncate font-medium">{group.name}</span>
        <span className="ml-auto shrink-0 text-muted-foreground">
          {items.length > 0 ? `${items.length} new` : "Nothing new"}
        </span>
      </ChoiceRow>
      {isChosen &&
        items.map((item) => (
          <NewItemRow
            key={item.externalId}
            item={item}
            status={statuses.find(({ id }) => id === item.statusId)}
            isChosen={!leftOut.has(item.externalId)}
            onChange={(isKept) => onLeaveOut(item.externalId, !isKept)}
          />
        ))}
    </li>
  )
}
