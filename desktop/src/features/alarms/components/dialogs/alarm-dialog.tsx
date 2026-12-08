import { useState, type FormEvent } from "react"
import { addHours, format, startOfHour } from "date-fns"

import {
  DAY_INITIALS,
  DAY_NAMES,
  EVERY_DAY,
  WEEK_ORDER,
  WEEKDAYS,
} from "@/features/alarms/constants/repeat-days"
import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarmDialogStore } from "@/features/alarms/store/alarm-dialog-store"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { timeLeft } from "@/features/alarms/utils/time-left"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useNow } from "@/hooks/dates/use-now"
import { formatFullDay, toDateKey } from "@/lib/format/dates"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import { cn } from "@/lib/utils"
import type { Alarm } from "@/types/bindings/alarms"

import { AppDialog, AppDialogFooter } from "@/components/dialogs/app-dialog"
import { DatePicker } from "@/components/forms/date-picker"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { IconCalendar } from "@tabler/icons-react"

interface AlarmFormProps {
  taskId: string
  alarm: Alarm | null
  onClose: () => void
}

const REPEAT_PRESETS = [
  { label: "Never", days: 0 },
  { label: "Weekdays", days: WEEKDAYS },
  { label: "Every day", days: EVERY_DAY },
]

function firstPlan(alarm: Alarm | null): AlarmPlan {
  if (alarm) {
    return { time: alarm.time, date: alarm.date, repeatDays: alarm.repeatDays }
  }
  const nextHour = addHours(startOfHour(new Date()), 1)
  return {
    time: format(nextHour, "HH:mm"),
    date: toDateKey(nextHour),
    repeatDays: 0,
  }
}

function AlarmForm({ taskId, alarm, onClose }: AlarmFormProps) {
  const now = useNow()
  const [plan, setPlan] = useState(() => firstPlan(alarm))
  const [text, setText] = useState("")
  const [hasTried, setTried] = useState(false)
  const { save, remove, isSaving } = useAlarmActions()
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

  function setDays(values: string[]) {
    change({
      repeatDays: values.reduce((mask, day) => mask | (1 << Number(day)), 0),
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (!nextRing(plan, new Date())) return
    const date = plan.repeatDays === 0 ? plan.date : null
    save({ id: alarm?.id ?? null, taskId, plan: { ...plan, date } })
    onClose()
  }

  function deleteAlarm() {
    if (alarm) remove([alarm])
    onClose()
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={handleFormKeys}
      className="flex flex-col"
    >
      <div className="flex flex-col gap-4 px-4 pt-2 pb-2">
        <Field className="gap-1">
          <FieldLabel htmlFor="alarm-when">Type when</FieldLabel>
          <Input
            id="alarm-when"
            autoFocus
            autoComplete="off"
            placeholder="Like 5pm, in 20 min, friday 9am or weekdays 8:30"
            value={text}
            onChange={(event) => typeWhen(event.target.value)}
          />
        </Field>
        <div className="flex items-start gap-3">
          <Field className="w-32 shrink-0 gap-1">
            <FieldLabel htmlFor="alarm-time">Time</FieldLabel>
            <Input
              id="alarm-time"
              type="time"
              required
              value={plan.time}
              onChange={(event) =>
                event.target.value && change({ time: event.target.value })
              }
              className="tabular-nums"
            />
          </Field>
          {plan.repeatDays === 0 && (
            <Field className="min-w-0 flex-1 gap-1">
              <FieldLabel>Day</FieldLabel>
              <DatePicker
                label="Day of the alarm"
                className="h-7 w-full justify-start"
                value={plan.date}
                onChange={(date) => date && change({ date })}
              >
                <IconCalendar />
                {plan.date ? formatFullDay(plan.date) : "Choose a day"}
              </DatePicker>
            </Field>
          )}
        </div>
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
                  onClick={() => change({ repeatDays: preset.days })}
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
            ? `Rings ${describePlan(plan, now).replace(/^\w/, (letter) => letter.toLowerCase())}, ${timeLeft(ring, now)}.`
            : "This time has already passed. Choose a later one."}
        </p>
      </div>
      <AppDialogFooter>
        {alarm && (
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
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {alarm ? "Save" : "Set alarm"}
          <Kbd>⌘↵</Kbd>
        </Button>
      </AppDialogFooter>
    </form>
  )
}

export function AlarmDialog() {
  const editing = useAlarmDialogStore((state) => state.editing)
  const opening = useAlarmDialogStore((state) => state.opening)
  const close = useAlarmDialogStore((state) => state.closeEditor)
  const task = useTask(editing?.taskId ?? null)

  return (
    <AppDialog
      isOpen={editing !== null && task !== null}
      onOpenChange={(isOpen) => !isOpen && close()}
      title={editing?.alarm ? "Edit alarm" : "New alarm"}
      description={task?.title}
      size="md"
    >
      {editing && (
        <AlarmForm
          key={opening}
          taskId={editing.taskId}
          alarm={editing.alarm}
          onClose={close}
        />
      )}
    </AppDialog>
  )
}
