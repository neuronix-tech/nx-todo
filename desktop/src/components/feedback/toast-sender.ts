import { toast } from "@/components/ui/toast"

export interface ToastOptions {
  title: string
  description?: string
  type: string
  timeout?: number
  actionProps?: { children: string; onClick: () => void }
}

export interface ToastSender {
  add: (options: ToastOptions) => string
  close: (id: string) => void
}

const thisWindow: ToastSender = {
  add: (options) => toast.add(options),
  close: (id) => {
    toast.close(id)
  },
}

let current = thisWindow

export function toastSender(): ToastSender {
  return current
}

export function sendToastsThrough(sender: ToastSender | null) {
  current = sender ?? thisWindow
}
