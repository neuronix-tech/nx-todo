import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentProps,
} from "react"

import { cn } from "@/lib/utils"

export function AutosizeTextarea({
  className,
  value,
  ref,
  autoFocus,
  ...props
}: ComponentProps<"textarea">) {
  const field = useRef<HTMLTextAreaElement>(null)

  const fitHeight = useCallback(() => {
    const element = field.current
    if (!element) return
    element.style.height = "auto"
    element.style.height = `${element.scrollHeight}px`
  }, [])

  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => field.current
  )

  useLayoutEffect(fitHeight, [fitHeight, value])

  useLayoutEffect(() => {
    const element = field.current
    if (!element || !autoFocus) return
    const end = element.value.length
    element.setSelectionRange(end, end)
  }, [autoFocus])

  useLayoutEffect(() => {
    const element = field.current
    if (!element) return
    let width = element.clientWidth
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return
      width = element.clientWidth
      fitHeight()
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [fitHeight])

  return (
    <textarea
      ref={field}
      autoFocus={autoFocus}
      rows={1}
      value={value}
      className={cn(
        "w-full shrink-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
