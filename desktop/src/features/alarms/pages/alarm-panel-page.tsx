import { useEffect, useRef } from "react"
import { listen } from "@tauri-apps/api/event"
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window"

import {
  DEFAULT_SNOOZE,
  SNOOZE_CHOICES,
} from "@/features/alarms/constants/snooze-choices"
import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarms } from "@/features/alarms/queries/use-alarms"
import { askAlarmWorktrees } from "@/features/alarms/services/ask-alarm-worktrees"
import { closeAlarmPanel } from "@/features/alarms/services/close-alarm-panel"
import { openAlarmTask } from "@/features/alarms/services/open-alarm-task"
import { snoozeUntil } from "@/features/alarms/utils/snooze-until"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useNow } from "@/hooks/dates/use-now"
import type { Alarm } from "@/types/bindings/alarms"

import { RingingAlarmCard } from "@/features/alarms/components/ringing/ringing-alarm-card"

const ALARM_OPENED_EVENT = "alarm-opened"
const ARM_DELAY_MS = 800
const PANEL_WIDTH = 480
const PANEL_PADDING = 24

export function AlarmPanelPage() {
  const now = useNow()
  const { data: alarms } = useAlarms()
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const { mutate: changeTasks, isPending: isMarkingDone } = useChangeTasks()
  const { stop, snooze } = useAlarmActions({ isQuiet: true })
  const { taskIds: doneTaskIds, close: forgetDone } = useDeleteWorktreesStore()
  const card = useRef<HTMLDivElement>(null)
  const armedAt = useRef(0)
  const needsCentering = useRef(true)
  const ringing = (alarms ?? [])
    .filter((alarm) => alarm.ringingSince)
    .sort((first, second) =>
      (first.ringingSince ?? "").localeCompare(second.ringingSince ?? "")
    )
  const [current] = ringing
  const isSingle = ringing.length === 1
  const finished = finishedStatusIds(statuses)
  const doneStatus = statuses.find((status) => status.category === "done")

  function taskOf(alarm: Alarm) {
    return tasks.find((task) => task.id === alarm.taskId) ?? null
  }

  function canMarkDone(alarm: Alarm) {
    const task = taskOf(alarm)
    return (
      task !== null && doneStatus !== undefined && !finished.has(task.statusId)
    )
  }

  function defaultChoice() {
    return SNOOZE_CHOICES.find(({ key }) => key === DEFAULT_SNOOZE)
  }

  function snoozeAlarms(targets: Alarm[], choice = defaultChoice()) {
    const until = choice && snoozeUntil(choice, new Date())
    if (!until) return
    for (const alarm of targets) snooze({ alarm, until })
  }

  function stopAll() {
    for (const alarm of ringing) stop(alarm)
  }

  function openTask(alarm: Alarm) {
    stop(alarm)
    void openAlarmTask(alarm.taskId)
  }

  function markDone(alarm: Alarm) {
    const task = taskOf(alarm)
    if (!task || !doneStatus) return
    changeTasks({
      tasks: [task],
      change: { field: "statusId", value: doneStatus.id },
    })
    stop(alarm)
  }

  function handleKey(event: KeyboardEvent) {
    if (!current || event.repeat) return
    const key = event.key.toLowerCase()
    const choice = SNOOZE_CHOICES.find((option) => option.key === key)
    if (key === "enter" && event.metaKey) stopAll()
    else if (event.metaKey) return
    else if (key === "s" || key === "escape") snoozeAlarms(ringing)
    else if (choice) snoozeAlarms(ringing, choice)
    else if (key === "o" && isSingle && taskOf(current)) openTask(current)
    else if (key === "d" && isSingle && canMarkDone(current)) markDone(current)
    else return
    event.preventDefault()
  }

  const latestKey = useRef(handleKey)
  useEffect(() => {
    latestKey.current = handleKey
  })

  useEffect(() => {
    document.documentElement.dataset.window = "alarm"
    armedAt.current = Date.now() + ARM_DELAY_MS
    const subscription = listen<boolean>(ALARM_OPENED_EVENT, (event) => {
      armedAt.current = Date.now() + ARM_DELAY_MS
      if (event.payload) needsCentering.current = true
    })
    const listener = (event: KeyboardEvent) => {
      if (Date.now() < armedAt.current) event.preventDefault()
      else latestKey.current(event)
    }
    window.addEventListener("keydown", listener)
    return () => {
      window.removeEventListener("keydown", listener)
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])

  useEffect(() => {
    if (alarms === undefined || ringing.length > 0 || isMarkingDone) return
    const closing = closeAlarmPanel()
    if (doneTaskIds.length === 0) return
    forgetDone()
    void closing.then(() => askAlarmWorktrees(doneTaskIds))
  }, [alarms, ringing.length, isMarkingDone, doneTaskIds, forgetDone])

  useEffect(() => {
    const element = card.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const size = new LogicalSize(
        PANEL_WIDTH,
        Math.ceil(element.getBoundingClientRect().height) + PANEL_PADDING
      )
      const panel = getCurrentWindow()
      void panel.setSize(size).then(() => {
        if (!needsCentering.current) return
        needsCentering.current = false
        return panel.center()
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [current?.id, ringing.length])

  if (!current) return null

  return (
    <main className="h-full p-3">
      <div
        ref={card}
        className="overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xl"
      >
        <RingingAlarmCard
          alarms={ringing}
          now={now}
          taskOf={taskOf}
          canMarkDone={canMarkDone}
          onStopAll={stopAll}
          onSnoozeAll={(choice) => snoozeAlarms(ringing, choice)}
          onStop={stop}
          onSnooze={(alarm) => snoozeAlarms([alarm])}
          onOpen={openTask}
          onDone={markDone}
        />
      </div>
    </main>
  )
}
