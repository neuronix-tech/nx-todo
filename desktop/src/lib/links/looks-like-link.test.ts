import { describe, expect, it } from "vitest"

import { looksLikeLink } from "@/lib/links/looks-like-link"

describe("looksLikeLink", () => {
  it("recognizes addresses, paths, applications and phone numbers", () => {
    for (const text of [
      "acme.com",
      "https://acme.com/a?b=c",
      "~/Documents",
      "/tmp",
      "slack://channel",
      "+52 81 1234 5678",
    ]) {
      expect(looksLikeLink(text)).toBe(true)
    }
  })

  it("leaves searches alone", () => {
    for (const text of ["login", "fix: login", "NXC-12", "version 2.0"]) {
      expect(looksLikeLink(text)).toBe(false)
    }
  })
})
