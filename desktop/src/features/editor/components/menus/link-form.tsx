import { useState, type FormEvent, type KeyboardEvent } from "react"
import type { Editor } from "@tiptap/react"

import { MenuButton } from "@/features/editor/components/menus/menu-button"
import { IconCheck, IconUnlink } from "@tabler/icons-react"

interface LinkFormProps {
  editor: Editor
  onDone: () => void
}

function completeAddress(address: string): string {
  return /^[a-z][a-z+.-]*:/i.test(address) ? address : `https://${address}`
}

export function LinkForm({ editor, onDone }: LinkFormProps) {
  const current = String(editor.getAttributes("link").href ?? "")
  const [address, setAddress] = useState(current)

  function apply() {
    const chain = editor.chain().focus().extendMarkRange("link")
    if (address.trim()) {
      chain.setLink({ href: completeAddress(address.trim()) }).run()
    } else {
      chain.unsetLink().run()
    }
    onDone()
  }

  function remove() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    onDone()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    apply()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape") return
    event.stopPropagation()
    editor.commands.focus()
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-0.5">
      <input
        autoFocus
        aria-label="Link address"
        placeholder="Paste a link..."
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        onKeyDown={handleKeyDown}
        className="h-6 w-56 bg-transparent px-1.5 text-xs outline-none placeholder:text-muted-foreground"
      />
      <MenuButton label="Apply link" icon={IconCheck} onPress={apply} />
      {current && (
        <MenuButton label="Remove link" icon={IconUnlink} onPress={remove} />
      )}
    </form>
  )
}
