import { check, type Update } from "@tauri-apps/plugin-updater"

export function findUpdate(): Promise<Update | null> {
  return check()
}
