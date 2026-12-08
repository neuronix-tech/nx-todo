import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useBusyTimes } from "@/features/integrations/queries/use-busy-times"
import {
  suggestEventTimes,
  type EventTimeOption,
} from "@/features/integrations/utils/calendar/suggest-event-times"

export function useEventTimes() {
  const isConnected = useIsIntegrationEnabled("google-calendar")
  const { data: busy = [] } = useBusyTimes(isConnected)

  function suggest(
    text: string,
    dueDate: string | null,
    minutes?: number
  ): EventTimeOption[] {
    return suggestEventTimes({ text, now: new Date(), busy, dueDate, minutes })
  }

  return { isConnected, suggest }
}
