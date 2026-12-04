import type { Provider } from "@/types/bindings/integrations"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

export function SourceMark({ provider }: { provider: Provider }) {
  return (
    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-muted">
      <ResourceIcon provider={provider} className="size-3" />
    </span>
  )
}
