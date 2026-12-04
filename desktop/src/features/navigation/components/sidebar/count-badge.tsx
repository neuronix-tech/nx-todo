import { toneClasses, type Tone } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

interface CountBadgeProps {
  count: number
  tone?: Tone
}

export function CountBadge({ count, tone }: CountBadgeProps) {
  if (count === 0) return null

  return (
    <span
      className={cn(
        "shrink-0 rounded px-1 text-[0.6875rem] tabular-nums",
        tone
          ? cn("font-semibold", toneClasses(tone).badge)
          : "text-muted-foreground"
      )}
    >
      {count}
    </span>
  )
}
