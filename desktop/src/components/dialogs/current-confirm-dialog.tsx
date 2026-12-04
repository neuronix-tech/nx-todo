import { useLastPresent } from "@/hooks/dom/use-last-present"
import { useConfirmStore } from "@/store/confirm/confirm-store"

import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"

export function CurrentConfirmDialog() {
  const { confirmation, close } = useConfirmStore()
  const shown = useLastPresent(confirmation)

  if (!shown) return null

  function handleConfirm() {
    close()
    confirmation?.onConfirm()
  }

  return (
    <ConfirmDialog
      {...shown}
      isOpen={confirmation !== null}
      onOpenChange={close}
      onConfirm={handleConfirm}
    />
  )
}
