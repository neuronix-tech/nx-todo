import type { KeyboardEvent } from "react"

import { useSourceIcons } from "@/features/integrations/queries/use-source-icons"
import { chooseGroups } from "@/features/integrations/services/choose-groups"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { countOf } from "@/lib/format/count-of"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type {
  IntegrationOverview,
  ItemGroup,
  NewItems,
} from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { ChoiceRow } from "@/features/integrations/components/review/choice-row"
import { GroupChoice } from "@/features/integrations/components/review/group-choice"

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

interface GroupChoicesProps {
  integration: IntegrationOverview
  news: NewItems
  leftOut: Set<string>
  onChange: (leftOut: Set<string>) => void
}

export function GroupChoices({
  integration,
  news,
  leftOut,
  onChange,
}: GroupChoicesProps) {
  const { provider, chosenGroups } = integration
  const { groupsLabel } = INTEGRATION_DETAILS[provider]
  const { data: icons = [] } = useSourceIcons(provider)
  const chosenCount = news.groups.filter(({ id }) =>
    chosenGroups.includes(id)
  ).length
  const isAllChosen = news.groups.every(({ id }) => chosenGroups.includes(id))
  const { mutate: choose } = useDesktopMutation(
    ({ groups, isChosen }: { groups: ItemGroup[]; isChosen: boolean }) =>
      chooseGroups(
        provider,
        groups.map(({ source }) => source),
        isChosen
      ),
    {
      onSuccess: (_, { groups, isChosen }) => {
        const stopped = groups.filter(({ id }) => news.here.includes(id))
        if (isChosen || stopped.length === 0) return
        const names =
          stopped.length === 1
            ? stopped[0]?.name
            : countOf(stopped.length, groupsLabel)
        successToast(
          `nx-todo stops adding new items from ${names}.`,
          "Their tasks stay and keep updating. To delete them here, use “Delete imported tasks”."
        )
      },
    }
  )

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const move = MOVES[event.key]
    if (!move) return
    event.preventDefault()
    const boxes = [
      ...event.currentTarget.querySelectorAll<HTMLElement>("[role=checkbox]"),
    ]
    const current = boxes.findIndex((box) => box === document.activeElement)
    boxes[current + move]?.focus()
  }

  function handleChooseAll(isChosen: boolean) {
    const groups = news.groups.filter(
      ({ id }) => chosenGroups.includes(id) !== isChosen
    )
    if (groups.length > 0) choose({ groups, isChosen })
  }

  function handleLeaveOut(id: string, isLeftOut: boolean) {
    const next = new Set(leftOut)
    if (isLeftOut) next.add(id)
    else next.delete(id)
    onChange(next)
  }

  return (
    <ul
      aria-label="What to bring"
      onKeyDown={handleKeyDown}
      className="max-h-112 overflow-y-auto border-t py-1"
    >
      <li className="mb-1 border-b pb-1">
        <ChoiceRow
          label={`Choose all ${groupsLabel}`}
          isChosen={isAllChosen}
          onChange={handleChooseAll}
        >
          <span className="font-medium">All {groupsLabel}</span>
          <span className="text-muted-foreground">
            {chosenCount} of {news.groups.length} chosen
          </span>
        </ChoiceRow>
      </li>
      {news.groups.map((group) => (
        <GroupChoice
          key={group.id}
          group={group}
          icon={icons.find(({ externalId }) => externalId === group.id)?.icon}
          items={news.items.filter((item) => item.group === group.id)}
          isChosen={chosenGroups.includes(group.id)}
          leftOut={leftOut}
          onChoose={(isChosen) => choose({ groups: [group], isChosen })}
          onLeaveOut={handleLeaveOut}
        />
      ))}
    </ul>
  )
}
