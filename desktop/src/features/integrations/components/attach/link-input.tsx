import { useState } from "react"

import { useAttachLink } from "@/features/integrations/hooks/use-attach-link"
import type { Task } from "@/types/bindings/tasks"

import { Command, CommandItem, CommandList } from "@/components/ui/command"
import { AttachInput } from "@/features/integrations/components/attach/attach-input"
import { IconLink } from "@tabler/icons-react"

interface LinkInputProps {
  task: Task
  onBack: () => void
  onDone: () => void
}

export function LinkInput({ task, onBack, onDone }: LinkInputProps) {
  const [link, setLink] = useState("")
  const { mutate: attach, isPending } = useAttachLink(task.id, onDone)

  return (
    <Command shouldFilter={false}>
      <AttachInput
        provider="link"
        placeholder="Paste a web address, a file path or a phone number..."
        value={link}
        isDisabled={isPending}
        onChange={setLink}
        onBack={onBack}
      />
      <CommandList className="p-1">
        {link.trim() && (
          <CommandItem value="attach" onSelect={() => attach(link)}>
            <IconLink />
            <span className="truncate">Attach “{link.trim()}”</span>
          </CommandItem>
        )}
      </CommandList>
    </Command>
  )
}
