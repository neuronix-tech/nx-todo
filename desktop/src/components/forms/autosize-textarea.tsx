import {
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

  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => field.current
  )

  useLayoutEffect(() => {
    const element = field.current
    if (!element || !autoFocus) return
    const end = element.value.length
    element.setSelectionRange(end, end)
    element.scrollIntoView({ block: "end" })
  }, [autoFocus])

  return (
    <div
      data-text={value}
      className={cn(
        "grid w-full min-w-0 wrap-break-word whitespace-pre-wrap after:invisible after:col-start-1 after:row-start-1 after:min-w-0 after:content-[attr(data-text)_'_']",
        className
      )}
    >
      <textarea
        ref={field}
        autoFocus={autoFocus}
        rows={1}
        value={value}
        className="col-start-1 row-start-1 min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground"
        {...props}
      />
    </div>
  )
}
