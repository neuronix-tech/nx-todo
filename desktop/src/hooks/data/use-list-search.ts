import { useState } from "react"

import { scoreText } from "@/lib/search/score-text"

export function useListSearch(placeholder: string) {
  const [value, setValue] = useState("")

  return {
    search: { placeholder, value, onChange: setValue },
    matches: (text: string) =>
      value.trim() === "" || scoreText(value, text) > 0,
  }
}
