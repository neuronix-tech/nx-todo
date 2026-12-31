import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import {
  MESSAGE_CLOSED_EVENT,
  MESSAGE_PRESSED_EVENT,
} from "@/features/messages/constants/message-events"
import {
  forgetMessage,
  messageSender,
  pressMessage,
} from "@/features/messages/utils/message-sender"

import { sendToastsThrough } from "@/components/feedback/toast-sender"

export function useMessageSender() {
  useEffect(() => {
    sendToastsThrough(messageSender)
    const subscriptions = [
      listen<string>(MESSAGE_PRESSED_EVENT, ({ payload }) =>
        pressMessage(payload)
      ),
      listen<string>(MESSAGE_CLOSED_EVENT, ({ payload }) =>
        forgetMessage(payload)
      ),
    ]
    return () => {
      sendToastsThrough(null)
      for (const subscription of subscriptions) {
        void subscription.then((unsubscribe) => unsubscribe())
      }
    }
  }, [])
}
