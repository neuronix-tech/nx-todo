import type { ReactNode } from "react"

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
  variant = "destructive",
  isConfirmDisabled = false,
  isPending = false,
  children,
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
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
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
