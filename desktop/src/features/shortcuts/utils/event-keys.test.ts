import { describe, expect, it } from "vitest"

import { eventKeys } from "@/features/shortcuts/utils/event-keys"

function press(key: string, modifiers = {}) {
  return eventKeys({
    key,
    code: "",
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...modifiers,
  })
}

describe("eventKeys", () => {
  it("names plain keys and combinations", () => {
    expect(press("c")).toBe("C")
    expect(press("k", { metaKey: true })).toBe("Mod+K")
    expect(press("Enter", { metaKey: true })).toBe("Mod+Enter")
    expect(press("J", { shiftKey: true })).toBe("Shift+J")
  })

  it("reads the key under Option, which types another character", () => {
    const option = { code: "KeyP", metaKey: true, altKey: true }
    expect(press("π", option)).toBe("Mod+Alt+P")
  })

  it("treats symbols the same on every keyboard", () => {
    expect(press("?", { shiftKey: true })).toBe("?")
  })

  it("waits for a key after a modifier", () => {
    expect(press("Meta", { metaKey: true })).toBeNull()
  })
})
