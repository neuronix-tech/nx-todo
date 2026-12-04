import type { KeyboardEvent } from "react"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import type { Provider } from "@/types/bindings/integrations"

import { CommandInput } from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface AttachInputProps {
  provider: Provider
  placeholder: string
  value: string
  isDisabled: boolean
  onChange: (value: string) => void
  onBack: () => void
}

export function AttachInput({
  provider,
  placeholder,
  value,
  isDisabled,
  onChange,
  onBack,
}: AttachInputProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Backspace" || value !== "") return
    event.preventDefault()
    onBack()
  }

  return (
    <>
      <div className="flex items-center gap-1.5 px-2.5 pt-2 pb-1 text-xs text-muted-foreground">
        <ResourceIcon provider={provider} />
        <span className="font-medium text-foreground">
          {INTEGRATION_DETAILS[provider].label}
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Kbd>⌫</Kbd> Back
        </span>
      </div>
      <CommandInput
        autoFocus
        placeholder={placeholder}
        value={value}
        disabled={isDisabled}
        onValueChange={onChange}
        onKeyDown={handleKeyDown}
      />
    </>
  )
}
