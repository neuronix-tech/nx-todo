import { useState, type ClipboardEvent, type KeyboardEvent } from "react"

import { listIcons } from "@/features/projects/utils/list-icons"
import { TONE_KEYS } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { ProjectIcon as ProjectIconValue } from "@/types/bindings/projects"

import { ToneDot } from "@/components/data-display/tone-dot"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { IconPhotoPlus, IconRefresh } from "@tabler/icons-react"

const COLUMNS = 10
const MOVES: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -COLUMNS,
  ArrowDown: COLUMNS,
}
const IMAGES = "image/png,image/jpeg,image/gif,image/webp"

interface IconPickerProps {
  initialTone: string
  hasOwnIcon: boolean
  onChoose: (icon: ProjectIconValue) => void
  onUpload: (file: File, tone: string) => void
  onFollow: () => void
}

export function IconPicker({
  initialTone,
  hasOwnIcon,
  onChoose,
  onUpload,
  onFollow,
}: IconPickerProps) {
  const [search, setSearch] = useState("")
  const [tone, setTone] = useState(initialTone)
  const [active, setActive] = useState(0)
  const icons = listIcons(search, tone)

  function handleSearch(value: string) {
    setSearch(value)
    setActive(0)
  }

  function handleKeyDown(event: KeyboardEvent) {
    const move = MOVES[event.key]
    if (move) {
      event.preventDefault()
      setActive(Math.min(Math.max(active + move, 0), icons.length - 1))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const icon = icons[active]
      if (icon) onChoose(icon)
    }
  }

  function handlePaste(event: ClipboardEvent) {
    const [file] = event.clipboardData.files
    if (!file) return
    event.preventDefault()
    onUpload(file, tone)
  }

  return (
    <div className="flex flex-col gap-3 p-3" onPaste={handlePaste}>
      <Input
        autoFocus
        autoComplete="off"
        aria-label="Search icons"
        placeholder="Search icons, or type an emoji or two letters..."
        value={search}
        onChange={(event) => handleSearch(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div
        role="listbox"
        aria-label="Icons"
        className="grid max-h-56 grid-cols-10 content-start gap-0.5 overflow-y-auto"
      >
        {icons.map((icon, index) => (
          <button
            key={`${icon.kind} ${icon.value}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-label={icon.value}
            aria-selected={index === active}
            ref={(node) => {
              if (index === active) node?.scrollIntoView({ block: "nearest" })
            }}
            onPointerMove={() => setActive(index)}
            onClick={() => onChoose(icon)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md",
              index === active && "bg-muted"
            )}
          >
            <ProjectIcon icon={icon} className="size-4.5" />
          </button>
        ))}
        {icons.length === 0 && (
          <p className="col-span-10 py-6 text-center text-xs text-muted-foreground">
            No icons found.
          </p>
        )}
      </div>
      <div role="group" aria-label="Colour" className="flex justify-between">
        {TONE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key}
            aria-pressed={key === tone}
            onClick={() => setTone(key)}
            className={cn(
              "flex size-6 items-center justify-center rounded-full border border-transparent",
              key === tone && "border-ring"
            )}
          >
            <ToneDot color={key} className="size-3.5" />
          </button>
        ))}
      </div>
      <footer className="flex items-center gap-2 border-t pt-3">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<label />}
        >
          <IconPhotoPlus />
          Image
          <input
            type="file"
            accept={IMAGES}
            aria-label="Image"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) onUpload(file, tone)
            }}
          />
        </Button>
        <span className="text-[0.6875rem] text-muted-foreground">
          or paste an image
        </span>
        {hasOwnIcon && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={onFollow}
          >
            <IconRefresh />
            Use the original icon
          </Button>
        )}
      </footer>
    </div>
  )
}
