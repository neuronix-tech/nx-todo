import { useLayoutEffect, useRef, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

export function AutosizeTextarea({
  className,
  value,
  ...props
}: ComponentProps<"textarea">) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    element.style.height = "auto"
    element.style.height = `${element.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      className={cn(
        "w-full resize-none bg-transparent outline-none placeholder:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
