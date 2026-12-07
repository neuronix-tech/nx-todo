import type { AnimationEvent } from "react"

import { cn } from "@/lib/utils"

const CYCLE_MS = 1700
const WAVE_STEPS = 7.5
const DOTS = Array.from({ length: 9 }, (_, index) => {
  const diagonal = Math.floor(index / 3) + (index % 3)
  return { animationDelay: `${(CYCLE_MS * diagonal) / WAVE_STEPS}ms` }
})

interface DotWaveProps {
  className?: string
}

function alignWithOtherWaves(event: AnimationEvent<HTMLSpanElement>) {
  for (const animation of event.currentTarget.getAnimations()) {
    animation.startTime = 0
  }
}

export function DotWave({ className }: DotWaveProps) {
  return (
    <span
      aria-hidden
      data-slot="dot-wave"
      className="grid shrink-0 grid-cols-[repeat(3,2px)] gap-px"
    >
      {DOTS.map((style, index) => (
        <span
          key={index}
          style={style}
          onAnimationStart={alignWithOtherWaves}
          className={cn(
            "block size-0.5 animate-dot-wave motion-reduce:animate-none",
            className
          )}
        />
      ))}
    </span>
  )
}
