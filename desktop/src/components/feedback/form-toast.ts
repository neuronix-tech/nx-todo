import { toastSender } from "@/components/feedback/toast-sender"

export function errorToast(message: string, description?: string) {
  toastSender().add({ title: message, description, type: "error" })
}

export function lastingErrorToast(message: string, description: string) {
  toastSender().add({ title: message, description, type: "error", timeout: 0 })
}

interface ToastActionOptions {
  label: string
  onClick: () => void
}

export function successToast(
  message: string,
  description?: string,
  action?: ToastActionOptions
) {
  const id: string = toastSender().add({
    title: message,
    description,
    type: "success",
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            toastSender().close(id)
            action.onClick()
          },
        }
      : undefined,
  })
}

export function waitingToast(
  message: string,
  description: string,
  action: ToastActionOptions
): string {
  return toastSender().add({
    title: message,
    description,
    type: "loading",
    timeout: 0,
    actionProps: { children: action.label, onClick: action.onClick },
  })
}

export function closeToast(id: string) {
  toastSender().close(id)
}

export function loadingToast(message: string): string {
  return toastSender().add({ title: message, type: "loading", timeout: 0 })
}
