import type { KeyboardEvent } from "react"

import type { Consequence } from "@/store/confirm/confirm-store"

import { ConsequenceList } from "@/components/dialogs/consequence-list"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Kbd } from "@/components/ui/kbd"

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  description: string
  consequences?: Consequence[]
  confirmLabel: string
  onConfirm: () => void
  onOpenChange: (isOpen: boolean) => void
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  consequences = [],
  confirmLabel,
  onConfirm,
  onOpenChange,
}: ConfirmDialogProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !event.metaKey) return
    event.preventDefault()
    event.stopPropagation()
    if (isOpen && !event.repeat) onConfirm()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent
        onKeyDownCapture={handleKeyDown}
        className="data-[size=default]:sm:max-w-md"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {consequences.length > 0 && (
          <ConsequenceList consequences={consequences} />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {confirmLabel}
            <Kbd>⌘↵</Kbd>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
