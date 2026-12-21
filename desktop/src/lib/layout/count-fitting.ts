interface Spacing {
  gap: number
  moreWidth: number
}

export function countFitting(
  widths: number[],
  available: number,
  { gap, moreWidth }: Spacing
) {
  let used = -gap
  let fitting = 0
  for (const [index, width] of widths.entries()) {
    used += gap + width
    const reserved = index === widths.length - 1 ? 0 : gap + moreWidth
    if (used + reserved <= available) fitting = index + 1
  }
  return Math.max(fitting, 1)
}
