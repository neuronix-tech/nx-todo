import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { ItemGroup, NewItem } from "@/types/bindings/integrations"

import { ChoiceRow } from "@/features/integrations/components/review/choice-row"
import { GroupProject } from "@/features/integrations/components/review/group-project"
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
      <div className="flex items-center pr-3 hover:bg-muted/50">
        <ChoiceRow
          label={group.name}
          className="min-w-0 flex-1 hover:bg-transparent"
          isChosen={isChosen}
          onChange={onChoose}
        >
          <span className="min-w-0 truncate font-medium">{group.name}</span>
          <span className="shrink-0 text-muted-foreground">
            {items.length > 0 ? `${items.length} new` : "Nothing new"}
          </span>
        </ChoiceRow>
        {isChosen && <GroupProject group={group} />}
      </div>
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
