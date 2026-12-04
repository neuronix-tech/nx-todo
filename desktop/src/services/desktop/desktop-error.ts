export class DesktopError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "DesktopError"
    this.code = code
  }
}
