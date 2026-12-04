import { useState } from "react"

import type { AppChoice } from "@/features/integrations/types/app-choice"

import { Command, CommandItem, CommandList } from "@/components/ui/command"
import { AttachInput } from "@/features/integrations/components/attach/attach-input"
import { IconLink } from "@tabler/icons-react"

interface LinkInputProps {
  onBack: () => void
  onChoose: (choice: AppChoice) => void
}

export function LinkInput({ onBack, onChoose }: LinkInputProps) {
  const [text, setText] = useState("")
  const link = text.trim()

  return (
    <Command shouldFilter={false}>
      <AttachInput
        provider="link"
        placeholder="Paste a web address, a file path or a phone number..."
        value={text}
        onChange={setText}
        onBack={onBack}
      />
      <CommandList className="p-1">
        {link && (
          <CommandItem
            value="attach"
            onSelect={() => onChoose({ kind: "link", link, title: link })}
          >
            <IconLink />
            <span className="truncate">Add the link “{link}”</span>
          </CommandItem>
        )}
      </CommandList>
    </Command>
  )
}
