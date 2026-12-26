import { useRef, type ReactNode } from "react"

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
  cancelLabel?: string
  variant?: "default" | "destructive"
  isConfirmDisabled?: boolean
  isPending?: boolean
  children?: ReactNode
  onConfirm: () => void
  onOpenChange: (isOpen: boolean) => void
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  consequences = [],
  confirmLabel,
  cancelLabel = "Cancel",
  variant = "destructive",
  isConfirmDisabled = false,
  isPending = false,
  children,
  onConfirm,
  onOpenChange,
}: ConfirmDialogProps) {
  const cancelButton = useRef<HTMLButtonElement>(null)
  useConfirmKeys({ isOpen, onConfirm, onCancel: () => onOpenChange(false) })

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent
        initialFocus={cancelButton}
        className="data-[size=default]:sm:max-w-md"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {consequences.length > 0 && (
          <ConsequenceList consequences={consequences} />
        )}
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelButton}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={variant}
            disabled={isConfirmDisabled}
            isLoading={isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
            <Kbd>⌘↵</Kbd>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
