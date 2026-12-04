import type { ReactNode } from "react"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconArrowMerge, IconPencil, IconTrash } from "@tabler/icons-react"

interface EditableListItemProps {
  icon: ReactNode
  name: string
  itemLabel: string
  leading?: ReactNode
  onEdit: () => void
  onMerge?: () => void
  onDelete?: () => void
}

function EditableList({ children }: { children: ReactNode }) {
  return <ul className="divide-y rounded-lg border bg-card">{children}</ul>
}

function EditableListItem({
  icon,
  name,
  itemLabel,
  leading,
  onEdit,
  onMerge,
  onDelete,
}: EditableListItemProps) {
  return (
    <li className="flex h-10 items-center gap-2.5 px-4 text-xs [&>svg]:size-3.5 [&>svg]:shrink-0">
      {leading}
      {icon}
      <TruncatedText text={name} className="flex-1" />
      <Hint label={`Edit ${itemLabel}`}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Edit ${name}`}
          onClick={onEdit}
        >
          <IconPencil />
        </Button>
      </Hint>
      {onMerge && (
        <Hint label={`Merge ${itemLabel}`}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Merge ${name}`}
            onClick={onMerge}
          >
            <IconArrowMerge />
          </Button>
        </Hint>
      )}
      {onDelete && (
        <Hint label={`Delete ${itemLabel}`}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${name}`}
            onClick={onDelete}
          >
            <IconTrash />
          </Button>
        </Hint>
      )}
    </li>
  )
}

export { EditableList, EditableListItem }
