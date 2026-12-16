import { useState } from "react"

import type {
  AppChoice,
  AttachedApp,
} from "@/features/integrations/types/app-choice"
import type { Provider } from "@/types/bindings/integrations"

import { IntegrationChoice } from "@/features/integrations/components/attach/integration-choice"
import { ItemSearch } from "@/features/integrations/components/attach/item-search"
import { LinkInput } from "@/features/integrations/components/attach/link-input"

interface AttachStepsProps {
  attached: AttachedApp[]
  projectId: string | null
  initialSearch?: string
  onChoose: (choice: AppChoice) => void
  onRemove: (app: AttachedApp) => void
  onConnect?: () => void
}

export function AttachSteps({
  attached,
  projectId,
  initialSearch = "",
  onChoose,
  onRemove,
  onConnect,
}: AttachStepsProps) {
  const [provider, setProvider] = useState<Provider | null>(null)

  function goBack() {
    setProvider(null)
  }

  if (provider === null) {
    return (
      <IntegrationChoice
        attached={attached}
        projectId={projectId}
        initialSearch={initialSearch}
        onEnter={setProvider}
        onChoose={onChoose}
        onRemove={onRemove}
        onConnect={onConnect}
      />
    )
  }
  if (provider === "link") {
    return <LinkInput onBack={goBack} onChoose={onChoose} />
  }
  return (
    <ItemSearch
      attached={attached}
      projectId={projectId}
      provider={provider}
      onBack={goBack}
      onChoose={onChoose}
    />
  )
}
