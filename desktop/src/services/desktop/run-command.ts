import { invoke, type InvokeArgs } from "@tauri-apps/api/core"
import { z } from "zod"

import { DesktopError } from "@/services/desktop/desktop-error"

const errorSchema = z.object({ code: z.string(), message: z.string() })

export async function runCommand<T>(
  command: string,
  args?: InvokeArgs
): Promise<T> {
  try {
    return await invoke<T>(command, args)
  } catch (cause) {
    const error = errorSchema.safeParse(cause)
    if (error.success) {
      throw new DesktopError(error.data.code, error.data.message)
    }
    throw new DesktopError("unknown", "Something failed. Please try again.")
  }
}
