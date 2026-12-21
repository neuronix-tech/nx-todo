import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

export function returnToField() {
  const field = isTypingTarget(document.activeElement)
    ? document.activeElement
    : document.querySelector("textarea[name='title']")
  if (field instanceof HTMLElement) field.focus()
}
