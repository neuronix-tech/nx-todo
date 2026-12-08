import type { StateMark } from "@/features/resources/types/resource-state"
import { toneClasses, type Tone } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { ToneDot } from "@/components/data-display/tone-dot"
import { DotWave } from "@/components/feedback/dot-wave"

interface ResourceStateMarkProps {
  mark: StateMark
  tone: Tone
  size: "sm" | "md"
}

const DOT_SIZES = { sm: "size-1.5", md: "size-2" }
const ICON_SIZES = { sm: "size-3", md: "size-3.5" }

export function ResourceStateMark({
  mark,
  tone,
  size,
}: ResourceStateMarkProps) {
  if (mark.kind === "none") return null
  if (mark.kind === "wave") return <DotWave className={toneClasses(tone).dot} />
  if (mark.kind === "dot")
    return <ToneDot color={tone} className={DOT_SIZES[size]} />
  const MarkIcon = mark.icon
  return (
    <MarkIcon
      aria-hidden
      data-slot="state-icon"
      className={cn("shrink-0", ICON_SIZES[size], toneClasses(tone).text)}
    />
  )
}
