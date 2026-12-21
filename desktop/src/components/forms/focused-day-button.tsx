import { useEffect, useRef, type ComponentProps } from "react"

import { CalendarDayButton } from "@/components/ui/calendar"

export function FocusedDayButton(
  props: ComponentProps<typeof CalendarDayButton>
) {
  const holder = useRef<HTMLSpanElement>(null)
  const isFocused = props.modifiers.focused

  useEffect(() => {
    if (!isFocused) return
    holder.current?.querySelector("button")?.focus({ preventScroll: true })
  }, [isFocused])

  return (
    <span ref={holder} className="contents">
      <CalendarDayButton {...props} />
    </span>
  )
}
