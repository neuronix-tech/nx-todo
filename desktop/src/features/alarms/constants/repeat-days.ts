export const EVERY_DAY = 0b111_1111
export const WEEKDAYS = 0b011_1110
export const WEEKENDS = 0b100_0001

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

export const DAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"] as const

export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const
