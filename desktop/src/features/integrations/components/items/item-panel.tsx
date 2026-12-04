import { useItemDetails } from "@/features/integrations/queries/use-item-details"
import type { Resource } from "@/types/bindings/resources"

import { ItemActionControl } from "@/features/integrations/components/items/item-action-control"
import { ItemComments } from "@/features/integrations/components/items/item-comments"
import { ItemFacts } from "@/features/integrations/components/items/item-facts"
import { Spinner } from "@/components/ui/spinner"

export function ItemPanel({ resource }: { resource: Resource }) {
  const { data: details, isLoading, error } = useItemDetails(resource.id)

  if (isLoading) {
    return (
      <div className="flex h-10 items-center gap-2 px-3 text-xs text-muted-foreground">
        <Spinner className="size-3" />
        Loading...
      </div>
    )
  }
  if (!details) {
    return (
      <p className="px-3 py-2 text-xs text-muted-foreground">
        {error?.message}
      </p>
    )
  }
  const comment = details.actions.find((action) => action.input === "text")

  return (
    <div className="flex flex-col gap-3 border-t px-3 py-2.5">
      {details.title !== resource.title && (
        <p className="text-xs font-medium select-text">{details.title}</p>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {details.actions
          .filter((action) => action.input !== "text")
          .map((action) => (
            <ItemActionControl
              key={action.key}
              resource={resource}
              action={action}
            />
          ))}
      </div>
      <ItemFacts facts={details.facts} />
      {comment && (
        <ItemComments
          resource={resource}
          action={comment}
          comments={details.comments}
        />
      )}
    </div>
  )
}
