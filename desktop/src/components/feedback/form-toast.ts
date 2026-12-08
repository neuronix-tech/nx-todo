import { toast } from "@/components/ui/toast"

export function errorToast(message: string, description?: string) {
  toast.add({ title: message, description, type: "error" })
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
  const id: string = toast.add({
    title: message,
    description,
    type: "success",
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            toast.close(id)
            action.onClick()
          },
        }
      : undefined,
  })
}
