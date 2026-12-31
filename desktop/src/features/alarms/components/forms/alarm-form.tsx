import { useRef, useState, type FormEvent } from "react"
import { addHours, format, startOfDay, startOfHour } from "date-fns"

import {
  DAY_INITIALS,
  DAY_NAMES,
  EVERY_DAY,
  WEEK_ORDER,
  WEEKDAYS,
} from "@/features/alarms/constants/repeat-days"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { timeLeft } from "@/features/alarms/utils/time-left"
import { useNow } from "@/hooks/dates/use-now"
import { toDateKey } from "@/lib/format/dates"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import { handlePickerFormKeys } from "@/features/alarms/utils/handle-picker-form-keys"
import { cn } from "@/lib/utils"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { DayCalendar } from "@/components/forms/day-calendar"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

interface AlarmFormProps {
  start: AlarmPlan | null
  submitLabel: string
  closeLabel?: string
  isInPicker?: boolean
  isSaving?: boolean
  onSave: (plan: AlarmPlan) => void
  onDelete?: () => void
  onClose: () => void
}

const REPEAT_PRESETS = [
  { label: "Never", days: 0 },
  { label: "Weekdays", days: WEEKDAYS },
  { label: "Every day", days: EVERY_DAY },
]

function firstPlan(start: AlarmPlan | null): AlarmPlan {
  if (start) {
    return { time: start.time, date: start.date, repeatDays: start.repeatDays }
  }
  const nextHour = addHours(startOfHour(new Date()), 1)
  return {
    time: format(nextHour, "HH:mm"),
    date: toDateKey(nextHour),
    repeatDays: 0,
  }
}

export function AlarmForm({
  start,
  submitLabel,
  closeLabel = "Cancel",
  isInPicker = false,
  isSaving = false,
  onSave,
  onDelete,
  onClose,
}: AlarmFormProps) {
  const now = useNow()
  const [plan, setPlan] = useState(() => firstPlan(start))
  const time = useRef<HTMLInputElement>(null)
  const [text, setText] = useState("")
  const [hasTried, setTried] = useState(false)
  const ring = nextRing(plan, new Date(now))
  const days = WEEK_ORDER.filter((day) => plan.repeatDays & (1 << day)).map(
    String
  )

  function change(next: Partial<AlarmPlan>) {
    setPlan((current) => ({ ...current, ...next }))
  }

  function typeWhen(value: string) {
    setText(value)
    const typed = parseAlarmText(value, new Date())
    if (typed) setPlan({ ...typed, date: typed.date ?? plan.date })
  }

  function chooseDay(date: string) {
    change({ date, repeatDays: 0 })
    time.current?.focus()
  }

  function followFocusedDay(date: string) {
    if (plan.repeatDays === 0 && plan.date !== date) change({ date })
  }

  function chooseRepeat(repeatDays: number) {
    change({ repeatDays })
    if (isInPicker) time.current?.focus()
  }

  function setDays(values: string[]) {
    change({
      repeatDays: values.reduce((mask, day) => mask | (1 << Number(day)), 0),
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    event.stopPropagation()
    setTried(true)
    if (!nextRing(plan, new Date())) return
    const date = plan.repeatDays === 0 ? plan.date : null
    onSave({ ...plan, date })
  }

  function deleteAlarm() {
    onDelete?.()
    onClose()
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={isInPicker ? handlePickerFormKeys : handleFormKeys}
      className="flex flex-col"
    >
      <div className="flex">
        <DayCalendar
          value={plan.repeatDays === 0 ? plan.date : null}
          autoFocus={isInPicker}
          disabled={{ before: startOfDay(now) }}
          className="shrink-0 border-r"
          onSelect={chooseDay}
          onDayFocus={followFocusedDay}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-3">
          {!isInPicker && (
            <Field className="gap-1">
              <FieldLabel htmlFor="alarm-when">Type when</FieldLabel>
              <Input
                id="alarm-when"
                autoFocus
                autoComplete="off"
                placeholder="Like 5pm, in 20 min or weekdays 8:30"
                value={text}
                onChange={(event) => typeWhen(event.target.value)}
              />
            </Field>
          )}
          <Field className="gap-1">
            <FieldLabel htmlFor="alarm-time">Time</FieldLabel>
            <Input
              ref={time}
              id="alarm-time"
              type="time"
              required
              value={plan.time}
              onChange={(event) =>
                event.target.value && change({ time: event.target.value })
              }
              className="w-32 tabular-nums"
            />
          </Field>
          <Field className="gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel>Repeat</FieldLabel>
              <div className="flex gap-1">
                {REPEAT_PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    size="xs"
                    variant={
                      plan.repeatDays === preset.days ? "secondary" : "ghost"
                    }
                    onClick={() => chooseRepeat(preset.days)}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
            <ToggleGroup
              multiple
              variant="outline"
              spacing={0}
              value={days}
              onValueChange={setDays}
              className="w-full"
            >
              {WEEK_ORDER.map((day) => (
                <ToggleGroupItem
                  key={day}
                  value={String(day)}
                  tabIndex={0}
                  aria-label={DAY_NAMES[day]}
                  className="flex-1"
                >
                  {DAY_INITIALS[day]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          <p
            role="status"
            className={cn(
              "text-xs",
              ring ? "text-muted-foreground" : hasTried && "text-destructive"
            )}
          >
            {ring
              ? `Rings ${describePlan(plan, now).replace(/^(Today|Tomorrow|Every|Weekdays|Weekends)/, (word) => word.toLowerCase())}, ${timeLeft(ring, now)}.`
              : "This time has already passed. Choose a later one."}
          </p>
        </div>
      </div>
      <AppDialogFooter>
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="mr-auto text-destructive"
            onClick={deleteAlarm}
          >
            Delete
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose}>
          {closeLabel}
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {submitLabel}
          <Kbd className="bg-primary-foreground/15 text-primary-foreground">
            {isInPicker ? "↵" : "⌘↵"}
          </Kbd>
        </Button>
      </AppDialogFooter>
    </form>
  )
}
