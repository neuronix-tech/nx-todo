import { cn } from "@/lib/utils"
import type { ItemCheck } from "@/types/bindings/integrations"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Button } from "@/components/ui/button"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface DeletionItemListProps {
  label: string
  checks: ItemCheck[]
  runningId: string | null
  ownerOf?: (check: ItemCheck) => string | null
  onClose: (check: ItemCheck) => void
  onFix: (check: ItemCheck) => void
}

function buttonLabel({ action, fix }: ItemCheck): string | null {
  return action?.label ?? fix?.label ?? null
}

export function DeletionItemList({
  label,
  checks,
  runningId,
  ownerOf,
  onClose,
  onFix,
}: DeletionItemListProps) {
  return (
    <ul
      aria-label={label}
      className="flex max-h-72 min-w-0 flex-col gap-3 overflow-y-auto rounded-md border bg-muted/30 p-3 text-xs/relaxed"
    >
      {checks.map((check) => (
        <li key={check.resourceId} className="flex min-w-0 gap-2.5">
          <ResourceIcon provider={check.provider} className="mt-0.5" />
          <div className="flex min-w-0 flex-1 flex-col">
            <TruncatedText text={check.title} className="font-medium" />
            {ownerOf?.(check) && (
              <TruncatedText
                text={`Task: ${ownerOf(check)}`}
                className="text-muted-foreground"
              />
            )}
            <span
              className={cn(
                check.outcome === "blocked"
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {check.text}
            </span>
          </div>
          {buttonLabel(check) && (
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 self-start"
              aria-label={`${buttonLabel(check)}: ${check.title}`}
              isLoading={runningId === check.resourceId}
              disabled={runningId !== null}
              onClick={() => (check.action ? onClose(check) : onFix(check))}
            >
              {buttonLabel(check)}
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
