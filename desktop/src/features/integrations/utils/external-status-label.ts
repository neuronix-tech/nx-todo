export function externalStatusLabel(externalStatus: string): string {
  const words = externalStatus.replaceAll("-", " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
