import type { KeyboardEvent } from "react"

import { chooseGroup } from "@/features/integrations/services/choose-group"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type {
  IntegrationOverview,
  ItemGroup,
  NewItems,
} from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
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
  const { mutate: choose } = useDesktopMutation(
    ({ group, isChosen }: { group: ItemGroup; isChosen: boolean }) =>
      chooseGroup(provider, group.id, isChosen),
    {
      onSuccess: (_, { group, isChosen }) => {
        if (isChosen || !news.here.includes(group.id)) return
        successToast(
          `nx-todo stops adding new items from ${group.name}.`,
          "Its tasks stay and keep updating. To delete them here, use “Delete imported tasks”."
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
      {news.groups.map((group) => (
        <GroupChoice
          key={group.id}
          group={group}
          items={news.items.filter((item) => item.group === group.id)}
          isChosen={chosenGroups.includes(group.id)}
          leftOut={leftOut}
          onChoose={(isChosen) => choose({ group, isChosen })}
          onLeaveOut={handleLeaveOut}
        />
      ))}
    </ul>
  )
}
