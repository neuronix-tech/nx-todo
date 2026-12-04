import type { KeyboardEvent } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { IconSearch } from "@tabler/icons-react"

export interface PageSearchProps {
  placeholder: string
  value: string
  onChange: (value: string) => void
}

export function PageSearch({ placeholder, value, onChange }: PageSearchProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && value !== "") {
      event.stopPropagation()
      onChange("")
    }
  }

  return (
    <InputGroup className="w-64 min-w-16 shrink-[99]">
      <InputGroupAddon>
        <IconSearch />
      </InputGroupAddon>
      <InputGroupInput
        data-page-search
        aria-label={placeholder}
        placeholder={placeholder}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {value === "" && (
        <InputGroupAddon align="inline-end" className="max-lg:hidden">
          <Kbd>⌘F</Kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
