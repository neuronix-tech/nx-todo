import { runCommand } from "@/services/desktop/run-command"

export async function addImage(file: File): Promise<string> {
  return runCommand("add_image", new Uint8Array(await file.arrayBuffer()))
}
