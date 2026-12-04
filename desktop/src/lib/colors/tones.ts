export const TONE_KEYS = [
  "slate",
  "zinc",
  "red",
  "orange",
  "amber",
  "yellow",
  "emerald",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "pink",
] as const

export type Tone = (typeof TONE_KEYS)[number]

interface ToneClasses {
  text: string
  dot: string
  badge: string
}

const TONES: Record<Tone, ToneClasses> = {
  slate: {
    text: "text-slate-600! dark:text-slate-400!",
    dot: "bg-slate-400",
    badge: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  },
  zinc: {
    text: "text-zinc-600! dark:text-zinc-400!",
    dot: "bg-zinc-500",
    badge: "bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
  },
  red: {
    text: "text-red-600! dark:text-red-400!",
    dot: "bg-red-500",
    badge: "bg-red-500/10 text-red-700 dark:text-red-300",
  },
  orange: {
    text: "text-orange-600! dark:text-orange-400!",
    dot: "bg-orange-500",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  amber: {
    text: "text-amber-600! dark:text-amber-400!",
    dot: "bg-amber-500",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  yellow: {
    text: "text-yellow-600! dark:text-yellow-400!",
    dot: "bg-yellow-400",
    badge: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-300",
  },
  emerald: {
    text: "text-emerald-600! dark:text-emerald-400!",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  cyan: {
    text: "text-cyan-600! dark:text-cyan-400!",
    dot: "bg-cyan-500",
    badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  },
  sky: {
    text: "text-sky-600! dark:text-sky-400!",
    dot: "bg-sky-500",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  blue: {
    text: "text-blue-600! dark:text-blue-400!",
    dot: "bg-blue-500",
    badge: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  indigo: {
    text: "text-indigo-600! dark:text-indigo-400!",
    dot: "bg-indigo-500",
    badge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  violet: {
    text: "text-violet-600! dark:text-violet-400!",
    dot: "bg-violet-500",
    badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  pink: {
    text: "text-pink-600! dark:text-pink-400!",
    dot: "bg-pink-500",
    badge: "bg-pink-500/10 text-pink-700 dark:text-pink-300",
  },
}

function isTone(color: string): color is Tone {
  return color in TONES
}

export function toneClasses(color: string): ToneClasses {
  return TONES[isTone(color) ? color : "zinc"]
}
