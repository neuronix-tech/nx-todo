import type { MouseEvent } from "react"

import { TONE_KEYS } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { ToneDot } from "@/components/data-display/tone-dot"

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  function pick(event: MouseEvent<HTMLButtonElement>, color: string) {
    event.currentTarget.focus()
    onChange(color)
  }

  return (
    <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-1">
      {TONE_KEYS.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-label={color}
          aria-checked={color === value}
          onClick={(event) => pick(event, color)}
          className={cn(
            "flex size-6 items-center justify-center rounded-md border border-transparent outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30",
            color === value && "border-ring bg-muted"
          )}
        >
          <ToneDot color={color} className="size-3" />
        </button>
      ))}
    </div>
  )
}
