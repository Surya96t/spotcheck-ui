import { readdirSync, readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { CHANGELOG } from "@/lib/changelog"

const DIR = "content/components"
const parts = readdirSync(DIR).map((file) => {
  const source = readFileSync(`${DIR}/${file}`, "utf8")
  return {
    slug: file.replace(/\.mdx$/, ""),
    released: /^released: "(\d{4}-\d{2}-\d{2})"$/m.exec(source)?.[1],
    kind: /^kind: (\S+)$/m.exec(source)?.[1],
  }
})

describe("changelog", () => {
  it("lists releases newest first, one entry per date", () => {
    const dates = CHANGELOG.map((entry) => entry.date)
    expect(dates).toEqual(dates.toSorted().reverse())
    expect(new Set(dates).size).toBe(dates.length)
  })

  it("gives every part a kind and a release date", () => {
    for (const part of parts) {
      expect(part.kind, part.slug).toBeTruthy()
      expect(part.released, part.slug).toBeTruthy()
    }
  })

  it("lists each part as new on the day it was released, and only real parts", () => {
    const slugs = new Set(parts.map((part) => part.slug))
    for (const part of parts) {
      const entry = CHANGELOG.find((candidate) => candidate.date === part.released)
      expect(entry, `${part.slug}: no changelog entry for ${part.released}`).toBeDefined()
      expect(entry?.items.some((item) => item.slug === part.slug && item.change === "new"), part.slug).toBe(true)
    }
    for (const entry of CHANGELOG) for (const item of entry.items) expect(slugs.has(item.slug), item.slug).toBe(true)
  })
})
