import { runCommand } from "@/services/desktop/run-command"

export function closeFinishedReview(): Promise<void> {
  return runCommand("close_finished_review")
}
