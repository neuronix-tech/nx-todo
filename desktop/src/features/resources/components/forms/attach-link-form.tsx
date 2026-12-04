import { useState, type FormEvent } from "react"

import { attachLink } from "@/features/resources/services/attach-link"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface AttachLinkFormProps {
  taskId: string
  autoFocus?: boolean
  onAttached?: () => void
}

export function AttachLinkForm({
  taskId,
  autoFocus,
  onAttached,
}: AttachLinkFormProps) {
  const [link, setLink] = useState("")
  const { mutate, isPending } = useDesktopMutation(
    (value: string) => attachLink(taskId, value),
    {
      onSuccess: () => {
        setLink("")
        onAttached?.()
      },
    }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (link.trim()) mutate(link)
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        autoFocus={autoFocus}
        value={link}
        aria-label="Link"
        placeholder="Paste a link, a file path or a phone number"
        onChange={(event) => setLink(event.target.value)}
      />
      {link.trim() && (
        <Button type="submit" variant="outline" isLoading={isPending}>
          Attach
        </Button>
      )}
    </form>
  )
}
