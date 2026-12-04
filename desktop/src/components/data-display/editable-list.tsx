import { Children, useRef, type ReactNode } from "react"
import { Link } from "react-router"

import { useArrowFocus } from "@/hooks/dom/use-arrow-focus"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconArrowMerge, IconPencil, IconTrash } from "@tabler/icons-react"

interface EditableListItemProps {
  icon: ReactNode
  name: string
  itemLabel: string
  href?: string
  detail?: ReactNode
  leading?: ReactNode
  onEdit?: () => void
  onRename?: () => void
  onMerge?: () => void
  onDelete?: () => void
}

function EditableList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)
  useArrowFocus(list)

  return (
    <ul
      ref={list}
      className="divide-y overflow-hidden rounded-lg border bg-card"
    >
      {Children.count(children) > 0 ? (
        children
      ) : (
        <li className="flex h-10 items-center px-4 text-xs text-muted-foreground">
          Nothing matches your search.
        </li>
      )}
    </ul>
  )
}

function EditableListItem({
  icon,
  name,
  itemLabel,
  href,
  detail,
  leading,
  onEdit,
  onRename,
  onMerge,
  onDelete,
}: EditableListItemProps) {
  const editVerb = onRename ? "Rename" : "Edit"

  return (
    <li className="flex h-10 items-center gap-2.5 px-4 text-xs has-[a:focus-visible]:bg-accent [&>svg]:size-3.5 [&>svg]:shrink-0">
      {leading}
      {icon}
      {href ? (
        <Link
          to={href}
          className="flex h-full min-w-0 flex-1 items-center font-medium outline-none hover:underline"
        >
          <TruncatedText text={name} />
        </Link>
      ) : (
        <TruncatedText text={name} className="flex-1" />
      )}
      {detail}
      <Hint label={`${editVerb} ${itemLabel}`}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${editVerb} ${name}`}
          onClick={onRename ?? onEdit}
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
