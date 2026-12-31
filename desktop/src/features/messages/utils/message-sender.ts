import { emitTo } from "@tauri-apps/api/event"

import {
  MESSAGE_SENT_EVENT,
  MESSAGE_WITHDRAWN_EVENT,
  MESSAGES_WINDOW,
} from "@/features/messages/constants/message-events"
import type { Message } from "@/features/messages/types/message"

import type { ToastSender } from "@/components/feedback/toast-sender"

const actions = new Map<string, () => void>()

export const messageSender: ToastSender = {
  add: ({ actionProps, ...options }) => {
    const id = crypto.randomUUID()
    if (actionProps) actions.set(id, actionProps.onClick)
    const message: Message = { ...options, id, action: actionProps?.children }
    void emitTo(MESSAGES_WINDOW, MESSAGE_SENT_EVENT, message)
    return id
  },
  close: (id) => {
    void emitTo(MESSAGES_WINDOW, MESSAGE_WITHDRAWN_EVENT, id)
  },
}

export function pressMessage(id: string) {
  actions.get(id)?.()
}

export function forgetMessage(id: string) {
  actions.delete(id)
}
