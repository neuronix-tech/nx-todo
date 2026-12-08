import { useEffect } from "react"

function keepPage(event: DragEvent) {
  if (event.dataTransfer?.types.includes("Files")) event.preventDefault()
}

export function useFileDropGuard() {
  useEffect(() => {
    window.addEventListener("dragover", keepPage)
    window.addEventListener("drop", keepPage)
    return () => {
      window.removeEventListener("dragover", keepPage)
      window.removeEventListener("drop", keepPage)
    }
  }, [])
}
