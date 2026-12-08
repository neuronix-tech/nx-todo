import { describe, expect, it } from "vitest"

import { trimEmptyEnd } from "@/features/editor/utils/trim-empty-end"

describe("trimEmptyEnd", () => {
  it("drops empty lines at the end", () => {
    expect(trimEmptyEnd("Text\n\n![a](nx-image:1)\n\n\n\n&nbsp;")).toBe(
      "Text\n\n![a](nx-image:1)"
    )
  })

  it("keeps empty lines in the middle", () => {
    expect(trimEmptyEnd("One\n\n&nbsp;\n\nTwo")).toBe("One\n\n&nbsp;\n\nTwo")
  })
})
