import { PROJECT_SYMBOLS } from "@/features/projects/constants/project-symbols"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { ProjectIcon as ProjectIconValue } from "@/types/bindings/projects"

import { IconFolder } from "@tabler/icons-react"

interface ProjectIconProps {
  icon: ProjectIconValue | null | undefined
  className?: string
}

export function ProjectIcon({ icon, className }: ProjectIconProps) {
  const size = cn("size-3.5 shrink-0", className)
  if (!icon) return <IconFolder className={cn(size, "text-muted-foreground")} />

  const { text, badge } = toneClasses(icon.tone)
  if (icon.kind === "image") {
    const query = new URLSearchParams({ source: icon.value })
    return (
      <img
        alt=""
        draggable={false}
        src={`nx-image://localhost/?${query}`}
        className={cn(size, "rounded-[3px] object-contain")}
      />
    )
  }
  if (icon.kind === "symbol") {
    const Glyph = PROJECT_SYMBOLS[icon.value]?.icon ?? IconFolder
    return <Glyph className={cn(size, text)} />
  }
  const isEmoji = icon.kind === "emoji"
  return (
    <span
      aria-hidden
      className={cn(
        "@container inline-flex items-center justify-center overflow-hidden rounded-[3px] leading-none font-semibold",
        size,
        !isEmoji && badge
      )}
    >
      <span className={isEmoji ? "text-[85cqw]" : "text-[58cqw] uppercase"}>
        {icon.value}
      </span>
    </span>
  )
}
