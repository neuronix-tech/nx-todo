import { useLayoutEffect, useRef } from "react"

interface ConfirmKeys {
  isOpen: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function useConfirmKeys({ isOpen, onConfirm, onCancel }: ConfirmKeys) {
  const latest = useRef({ onConfirm, onCancel })
  useLayoutEffect(() => {
    latest.current = { onConfirm, onCancel }
  })

  useLayoutEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter") return
      const isOnButton =
        event.target instanceof HTMLElement &&
        event.target.closest("[role=alertdialog] button") !== null
      if (!event.metaKey && isOnButton) return
      event.preventDefault()
      event.stopPropagation()
      if (event.repeat) return
      if (event.metaKey) latest.current.onConfirm()
      else latest.current.onCancel()
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [isOpen])
}
