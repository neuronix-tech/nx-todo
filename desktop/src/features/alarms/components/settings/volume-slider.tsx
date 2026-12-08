import { Slider } from "@base-ui/react/slider"

import { IconVolume, IconVolume2 } from "@tabler/icons-react"

interface VolumeSliderProps {
  value: number
  onChange: (value: number) => void
  onCommit: (value: number) => void
}

const PAGE_STEP = 10

export function VolumeSlider({ value, onChange, onCommit }: VolumeSliderProps) {
  return (
    <div className="flex w-64 items-center gap-2">
      <IconVolume2 className="size-3.5 shrink-0 text-muted-foreground" />
      <Slider.Root
        min={0}
        max={100}
        step={1}
        largeStep={PAGE_STEP}
        value={value}
        onValueChange={onChange}
        onValueCommitted={onCommit}
        className="flex-1"
      >
        <Slider.Control className="flex h-5 w-full touch-none items-center select-none">
          <Slider.Track className="relative h-1 w-full rounded-full bg-muted">
            <Slider.Indicator className="rounded-full bg-primary" />
            <Slider.Thumb
              getAriaLabel={() => "Alarm volume"}
              className="size-3.5 rounded-full border border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <IconVolume className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="w-9 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
        {value}%
      </span>
    </div>
  )
}
