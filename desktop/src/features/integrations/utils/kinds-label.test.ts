import { describe, expect, it } from "vitest"

import { kindsLabel } from "@/features/integrations/utils/kinds-label"

describe("kindsLabel", () => {
  it("names each of the three variants of the badge", () => {
    expect(kindsLabel(["items"])).toBe("Items")
    expect(kindsLabel(["property"])).toBe("Property")
    expect(kindsLabel(["items", "property"])).toBe("Items/Property")
  })
})
