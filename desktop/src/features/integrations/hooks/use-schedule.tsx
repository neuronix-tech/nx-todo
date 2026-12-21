import { useNavigate } from "react-router"
import { differenceInMinutes } from "date-fns"
import { useQueryClient } from "@tanstack/react-query"

import { useEventTimes } from "@/features/integrations/hooks/use-event-times"
import { BUSY_TIMES_KEY } from "@/features/integrations/queries/use-busy-times"
import { useItemActions } from "@/features/integrations/queries/use-item-actions"
import { createTaskEvent } from "@/features/integrations/services/create-task-event"
import { runItemAction } from "@/features/integrations/services/run-item-action"
import { describeEventTime } from "@/features/integrations/utils/calendar/describe-event-time"
import { fromInterval } from "@/features/integrations/utils/calendar/event-interval"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import type { Question } from "@/features/navigation/types/transaction"
import { propertyResources } from "@/features/resources/utils/app-resources"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { matchScore } from "@/lib/search/match-score"
import type { Resource } from "@/types/bindings/resources"
import type { Task } from "@/types/bindings/tasks"

import { errorToast, successToast } from "@/components/feedback/form-toast"
import { IconCalendarX, IconClock } from "@tabler/icons-react"

export const SCHEDULE = "Schedule"
const REMOVE = "Remove from your calendar"
const REMOVE_VALUE = "remove"
export const EVENT_TIME_PLACEHOLDER =
  "When? Type a day and a time, like “fri 3pm” or “tomorrow 10:30 for 30m”..."

const PROVIDER = "google-calendar"

interface TimeChange {
  task: Task
  interval: string
}

function describe(interval: string): string | undefined {
  const time = fromInterval(interval)
  return time ? describeEventTime(time, new Date()) : undefined
}

function eventMinutes(event: Resource | undefined): number | undefined {
  const time = event?.metadata.timeRange
    ? fromInterval(event.metadata.timeRange)
    : null
  if (!time || time.isAllDay) return undefined
  return differenceInMinutes(time.end, time.start)
}

export function useSchedule() {
  const { isConnected, suggest } = useEventTimes()
  const actions = useItemActions().filter(
    ({ provider }) => provider === PROVIDER
  )
  const timeAction = actions.find(({ action }) => action.input === "time")
  const removeAction = actions.find(({ action }) => action.input === "nothing")
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const openAt = useCommandPaletteStore((state) => state.openAt)

  function refreshBusyTimes() {
    void queryClient.invalidateQueries({ queryKey: BUSY_TIMES_KEY })
  }

  const { mutate: setTime } = useDesktopMutation(
    async ({ task, interval }: TimeChange) => {
      const event = eventOf(task)
      if (event && timeAction) {
        await runItemAction({
          resourceId: event.id,
          key: timeAction.action.key,
          value: interval,
        })
      } else {
        await createTaskEvent(task.id, interval)
      }
    },
    {
      onSuccess: (_, { interval }) => {
        successToast("Scheduled.", describe(interval))
        refreshBusyTimes()
      },
    }
  )
  const { mutate: remove } = useDesktopMutation(
    async (task: Task) => {
      const event = eventOf(task)
      if (!event || !removeAction) return
      await runItemAction({
        resourceId: event.id,
        key: removeAction.action.key,
        value: "",
      })
      return event.metadata.timeRange
    },
    {
      onSuccess: (interval, task) => {
        refreshBusyTimes()
        if (!interval) return
        offerUndo("Removed from your calendar.", {
          title: describe(interval) ?? task.title,
          revert: () => createTaskEvent(task.id, interval).then(() => null),
        })
      },
    }
  )

  function eventOf(task: Task): Resource | undefined {
    return propertyResources(task.resources).find(
      ({ provider, endedAt }) => provider === PROVIDER && endedAt === null
    )
  }

  function question(task: Task): Question {
    const event = eventOf(task)
    const minutes = eventMinutes(event)
    return {
      placeholder: EVENT_TIME_PLACEHOLDER,
      suggest: (text) => [
        ...suggest(text, task.dueDate, minutes).map((option) => ({
          ...option,
          icon: <IconClock />,
        })),
        ...(event && (!text.trim() || matchScore(REMOVE, text) > 0)
          ? [
              {
                value: REMOVE_VALUE,
                label: REMOVE,
                detail: "Undo brings it back",
                icon: <IconCalendarX />,
              },
            ]
          : []),
      ],
    }
  }

  function open(task: Task) {
    if (!isConnected) {
      errorToast("Connect Google Calendar to schedule your tasks.")
      void navigate(`/integrations/${PROVIDER}`)
      return
    }
    openAt({
      kind: "ask",
      title: `${SCHEDULE}: ${task.title}`,
      question: question(task),
      answer: (value) => answer(task, value),
    })
  }

  function answer(task: Task, value: string) {
    if (value === REMOVE_VALUE) remove(task)
    else setTime({ task, interval: value })
  }

  return { isConnected, eventOf, question, open, answer }
}
