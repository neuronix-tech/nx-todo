import { toneClasses, type Tone } from "@/lib/colors/tones"

import { ToneDot } from "@/components/data-display/tone-dot"
import { DotWave } from "@/components/feedback/dot-wave"

interface ResourceStateMarkProps {
  tone: Tone
  isLive: boolean
  size: "sm" | "md"
}

const DOT_SIZES = { sm: "size-1.5", md: "size-2" }

export function ResourceStateMark({
  tone,
  isLive,
  size,
}: ResourceStateMarkProps) {
  if (isLive) return <DotWave className={toneClasses(tone).dot} />
  return <ToneDot color={tone} className={DOT_SIZES[size]} />
}
