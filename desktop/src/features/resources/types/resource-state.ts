import type { ComponentType } from "react"

import type { Tone } from "@/lib/colors/tones"

export type StateIcon = ComponentType<{ className?: string }>

export type StateMark =
  | { kind: "dot" }
  | { kind: "wave" }
  | { kind: "icon"; icon: StateIcon }
  | { kind: "none" }

export interface StateGlyph {
  icon: StateIcon
  tone: Tone
}

export interface ResourceState {
  label: string
  tone: Tone
  mark: StateMark
  glyph?: StateGlyph
}
