import { resourceProvider } from "@/features/resources/constants/providers"
import type { StateGlyph } from "@/features/resources/types/resource-state"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

interface ResourceIconProps {
  provider: string
  glyph?: StateGlyph
  className?: string
}

export function ResourceIcon({
  provider,
  glyph,
  className,
}: ResourceIconProps) {
  const { icon: ProviderGlyph, tone } = glyph ?? resourceProvider(provider)
  return (
    <ProviderGlyph
      className={cn("size-3.5 shrink-0", toneClasses(tone).text, className)}
    />
  )
}
