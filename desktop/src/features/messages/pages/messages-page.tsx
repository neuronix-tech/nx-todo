import { useEffect, useRef } from "react"
import { emitTo, listen } from "@tauri-apps/api/event"

import {
  MESSAGE_CLOSED_EVENT,
  MESSAGE_PRESSED_EVENT,
  MESSAGE_SENT_EVENT,
  MESSAGE_WITHDRAWN_EVENT,
  SENDER_WINDOW,
} from "@/features/messages/constants/message-events"
import { useHoldUnderMouse } from "@/features/messages/hooks/use-hold-under-mouse"
import { useStackHeight } from "@/features/messages/hooks/use-stack-height"
import { hideMessages } from "@/features/messages/services/hide-messages"
import { showMessages } from "@/features/messages/services/show-messages"
import type { Message } from "@/features/messages/types/message"

import { toast, useToastManager } from "@/components/ui/toast"

function addMessage({ id, action, ...message }: Message) {
  toast.add({
    ...message,
    id,
    actionProps: action
      ? {
          children: action,
          onClick: () => void emitTo(SENDER_WINDOW, MESSAGE_PRESSED_EVENT, id),
        }
      : undefined,
    onClose: () => void emitTo(SENDER_WINDOW, MESSAGE_CLOSED_EVENT, id),
  })
}

export function MessagesPage() {
  const { toasts } = useToastManager()
  const isEmpty = toasts.length === 0
  const lastCommand = useRef<Promise<void>>(Promise.resolve())

  useStackHeight()
  useHoldUnderMouse()

  useEffect(() => {
    document.documentElement.dataset.window = "messages"
    const subscriptions = [
      listen<Message>(MESSAGE_SENT_EVENT, ({ payload }) => addMessage(payload)),
      listen<string>(MESSAGE_WITHDRAWN_EVENT, ({ payload }) =>
        toast.close(payload)
      ),
    ]
    return () => {
      for (const subscription of subscriptions) {
        void subscription.then((unsubscribe) => unsubscribe())
      }
    }
  }, [])

  useEffect(() => {
    const next = isEmpty ? hideMessages : showMessages
    lastCommand.current = lastCommand.current.then(next, next)
  }, [isEmpty])

  return null
}
