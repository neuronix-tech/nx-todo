import {
  DEFAULT_SNOOZE,
  SNOOZE_CHOICES,
  type SnoozeChoice,
} from "@/features/alarms/constants/snooze-choices"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

interface SnoozeChoiceGridProps {
  label: string
  onSnooze: (choice: SnoozeChoice) => void
}

export function SnoozeChoiceGrid({ label, onSnooze }: SnoozeChoiceGridProps) {
  return (
    <div className="flex flex-col gap-1.5 px-4 pt-3">
      <p className="text-[0.6875rem] text-muted-foreground">{label}</p>
      <div className="grid grid-cols-3 gap-1">
        {SNOOZE_CHOICES.map((choice) => (
          <Button
            key={choice.key}
            variant={choice.key === DEFAULT_SNOOZE ? "secondary" : "ghost"}
            size="sm"
            className="justify-between"
            onClick={() => onSnooze(choice)}
          >
            {choice.label}
            <Kbd>{choice.key}</Kbd>
          </Button>
        ))}
      </div>
    </div>
  )
}
