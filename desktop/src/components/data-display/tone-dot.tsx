import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

interface ToneDotProps {
  color: string
  className?: string
}

export function ToneDot({ color, className }: ToneDotProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "size-2 shrink-0 rounded-full",
        toneClasses(color).dot,
        className
      )}
    />
  )
}
