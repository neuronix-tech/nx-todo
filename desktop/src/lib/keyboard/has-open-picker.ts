const OPEN_PICKER = "[aria-haspopup][aria-expanded='true']"

export function hasOpenPicker(form: Element): boolean {
  return form.querySelector(OPEN_PICKER) !== null
}
