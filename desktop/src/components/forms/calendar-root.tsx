import type { ComponentProps } from "react"
import type { Root } from "react-day-picker"

export function CalendarRoot({
  rootRef,
  ...props
}: ComponentProps<typeof Root>) {
  return <div data-slot="calendar" ref={rootRef} {...props} />
}
