import { runCommand } from "@/services/desktop/run-command"

export function cancelGoogleSignIn(): Promise<void> {
  return runCommand("cancel_google_sign_in")
}
