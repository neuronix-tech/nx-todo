import { useState, type FormEvent } from "react"

import { AppDialog, AppDialogFooter } from "@/components/dialogs/app-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

interface NameDialogProps {
  isOpen: boolean
  title: string
  initialName: string
  isPending: boolean
  onSave: (name: string) => void
  onOpenChange: (isOpen: boolean) => void
}

export function NameDialog({
  isOpen,
  title,
  initialName,
  isPending,
  onSave,
  onOpenChange,
}: NameDialogProps) {
  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      size="sm"
    >
      <NameForm
        initialName={initialName}
        isPending={isPending}
        onSave={onSave}
      />
    </AppDialog>
  )
}

function NameForm({
  initialName,
  isPending,
  onSave,
}: Pick<NameDialogProps, "initialName" | "isPending" | "onSave">) {
  const [name, setName] = useState(initialName)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (name.trim()) onSave(name)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field className="gap-1 px-4 py-2">
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input
          id="name"
          autoFocus
          autoComplete="off"
          value={name}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <AppDialogFooter>
        <Button type="submit" isLoading={isPending}>
          Save
        </Button>
      </AppDialogFooter>
    </form>
  )
}
