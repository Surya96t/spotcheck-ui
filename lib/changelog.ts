import changelog from "@/content/changelog.json"

export type ChangeKind = "new" | "update" | "rework"
export type ChangelogItem = { slug: string; change: ChangeKind; note?: string }
export type ChangelogEntry = { date: string; title: string; summary: string; items: ChangelogItem[] }

/** Every release, newest first. */
export const CHANGELOG = (changelog.entries as ChangelogEntry[]).toSorted((a, b) => b.date.localeCompare(a.date))

export const CHANGE_LABEL: Record<ChangeKind, string> = { new: "New", update: "Update", rework: "Rework" }
