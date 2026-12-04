import { useState } from "react"

import type { Provider } from "@/types/bindings/integrations"
import type { Task } from "@/types/bindings/tasks"

import { IntegrationChoice } from "@/features/integrations/components/attach/integration-choice"
import { ItemSearch } from "@/features/integrations/components/attach/item-search"
import { LinkInput } from "@/features/integrations/components/attach/link-input"

interface AttachStepsProps {
  task: Task
  onDone: () => void
}

export function AttachSteps({ task, onDone }: AttachStepsProps) {
  const [provider, setProvider] = useState<Provider | null>(null)

  function goBack() {
    setProvider(null)
  }

  if (provider === null) {
    return (
      <IntegrationChoice task={task} onChoose={setProvider} onDone={onDone} />
    )
  }
  if (provider === "link") {
    return <LinkInput task={task} onBack={goBack} onDone={onDone} />
  }
  return (
    <ItemSearch
      task={task}
      provider={provider}
      onBack={goBack}
      onDone={onDone}
    />
  )
}
