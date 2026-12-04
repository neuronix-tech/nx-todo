import { useConfirmKeys } from "@/hooks/dom/use-confirm-keys"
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
  variant?: "default" | "destructive"
  onConfirm: () => void
  onOpenChange: (isOpen: boolean) => void
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  consequences = [],
  confirmLabel,
  variant = "destructive",
  onConfirm,
  onOpenChange,
}: ConfirmDialogProps) {
  useConfirmKeys({ isOpen, onConfirm, onCancel: () => onOpenChange(false) })

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="data-[size=default]:sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {consequences.length > 0 && (
          <ConsequenceList consequences={consequences} />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant={variant} onClick={onConfirm}>
            {confirmLabel}
            <Kbd>⌘↵</Kbd>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
