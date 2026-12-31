import type { KeyboardEvent } from "react"

const READY_TO_SUBMIT = "input, [aria-pressed='true']"

export function handlePickerFormKeys(event: KeyboardEvent<HTMLFormElement>) {
  const { target } = event
  if (event.key !== "Enter" || !(target instanceof Element)) return
  if (!event.metaKey && !target.matches(READY_TO_SUBMIT)) return
  event.preventDefault()
  event.currentTarget.requestSubmit()
}
