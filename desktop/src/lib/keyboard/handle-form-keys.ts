import type { KeyboardEvent } from "react"

const FIELDS = "input, textarea, button:not(:disabled)"

export function handleFormKeys(event: KeyboardEvent<HTMLFormElement>) {
  const form = event.currentTarget
  const { target } = event
  if (event.key !== "Enter" || !(target instanceof HTMLElement)) return
  if (!form.contains(target)) return
  if (event.metaKey) {
    event.preventDefault()
    form.requestSubmit()
  } else if (target instanceof HTMLInputElement) {
    event.preventDefault()
    const fields = [...form.querySelectorAll<HTMLElement>(FIELDS)]
    fields[fields.indexOf(target) + 1]?.focus()
  }
}
