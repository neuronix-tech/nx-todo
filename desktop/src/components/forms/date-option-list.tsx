import { useRef, type KeyboardEvent } from "react"

import { datePresets } from "@/lib/dates/date-presets"
import { formatDay } from "@/lib/format/dates"

import { DayCalendar } from "@/components/forms/day-calendar"
import { OptionList } from "@/components/forms/option-list"
import { Kbd } from "@/components/ui/kbd"
import { IconCalendar, IconCalendarOff } from "@tabler/icons-react"

const NONE = "none"
const SEARCH = "[cmdk-input]"
const FOCUSED_DAY = "[data-day][tabindex='0']"

interface DateOptionListProps {
  value: string | null
  placeholder: string
  noneLabel?: string
  initialSearch?: string
  onSelect: (value: string | null) => void
}

export function DateOptionList({
  value,
  placeholder,
  noneLabel,
  initialSearch,
  onSelect,
}: DateOptionListProps) {
  const list = useRef<HTMLDivElement>(null)
  const presets = datePresets(new Date()).map((preset) => ({
    value: preset.value,
    label: preset.label,
    keywords: preset.keywords,
    detail: formatDay(preset.value),
    icon: <IconCalendar />,
  }))
  const none = noneLabel
    ? [{ value: NONE, label: noneLabel, icon: <IconCalendarOff /> }]
    : []

  function focusIn(selector: string, event: KeyboardEvent<HTMLDivElement>) {
    const next = list.current?.querySelector<HTMLElement>(selector)
    if (!next) return
    event.preventDefault()
    event.stopPropagation()
    next.focus({ preventScroll: true })
  }

  function isAfterText(target: HTMLElement) {
    return (
      target instanceof HTMLInputElement &&
      target.matches(SEARCH) &&
      target.selectionStart === target.value.length
    )
  }

  function isOnFirstColumn(target: HTMLElement) {
    const cell = target.closest("td")
    return target.matches("[data-day]") && cell?.previousElementSibling === null
  }

  function isOnLastChoice(target: HTMLElement) {
    if (!target.matches(SEARCH)) return false
    const choices = list.current?.querySelectorAll("[cmdk-item]") ?? []
    const last = choices[choices.length - 1]
    return last === undefined || last.getAttribute("aria-selected") === "true"
  }

  function isOnFirstWeek(target: HTMLElement) {
    const cell = target.closest("td")
    if (!target.matches("[data-day]") || !cell?.parentElement) return false
    const column = [...cell.parentElement.children].indexOf(cell)
    const above =
      cell.parentElement.previousElementSibling?.children.item(column)
    return !above || above.hasAttribute("data-outside")
  }

  function moveBetweenListAndCalendar(event: KeyboardEvent<HTMLDivElement>) {
    const { key, shiftKey, target } = event
    if (!(target instanceof HTMLElement)) return
    const toCalendar =
      (key === "Tab" && !shiftKey && target.matches(SEARCH)) ||
      (key === "ArrowRight" && !shiftKey && isAfterText(target)) ||
      (key === "ArrowDown" && !shiftKey && isOnLastChoice(target))
    const toList =
      (key === "Tab" && shiftKey && target.matches("[data-day]")) ||
      (key === "ArrowLeft" && !shiftKey && isOnFirstColumn(target)) ||
      (key === "ArrowUp" && !shiftKey && isOnFirstWeek(target))
    if (toCalendar) focusIn(FOCUSED_DAY, event)
    else if (toList) focusIn(SEARCH, event)
  }

  return (
    <div
      ref={list}
      onKeyDownCapture={moveBetweenListAndCalendar}
      className="flex items-stretch"
    >
      <div className="flex min-w-56 flex-1 flex-col">
        <OptionList
          placeholder={placeholder}
          initialSearch={initialSearch}
          options={[...presets, ...none]}
          selected={[value ?? NONE]}
          onSelect={(next) => onSelect(next === NONE ? null : next)}
        />
        <p className="flex items-center gap-1.5 px-3 pb-2 text-[0.6875rem] text-muted-foreground">
          <Kbd>→</Kbd>
          or
          <Kbd>Tab</Kbd>
          go to the calendar
        </p>
      </div>
      <DayCalendar value={value} className="border-l" onSelect={onSelect} />
    </div>
  )
}
