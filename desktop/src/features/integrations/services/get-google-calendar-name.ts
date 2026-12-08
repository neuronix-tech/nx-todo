import { runCommand } from "@/services/desktop/run-command"

export function getGoogleCalendarName(): Promise<string | null> {
  return runCommand("read_google_calendar_name")
}
