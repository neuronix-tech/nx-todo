import type { Update } from "@tauri-apps/plugin-updater"

import { restartAfterUpdate } from "@/features/updates/services/restart-after-update"

export async function installUpdate(update: Update): Promise<void> {
  await update.downloadAndInstall()
  await restartAfterUpdate()
}
