import roadmap from "@/content/roadmap.json"
import { getComponents } from "@/lib/catalog"
import { CHANGELOG } from "@/lib/changelog"
import { formatNoteDate } from "@/lib/field-notes"

export type RoadmapItem = { name: string; note?: string }
export type RoadmapColumn = { title: string; status: string; items: RoadmapItem[] }

/** Now is counted from what has shipped; Next and Later come from content/roadmap.json. */
export function getRoadmap(): RoadmapColumn[] {
  const count = getComponents().length
  const latest = CHANGELOG[0]
  return [
    {
      title: "Now",
      status: "Shipped",
      items: [
        { name: `${count} components`, note: "AI review, motion, 3D and everyday UI" },
        { name: "Three skins", note: "Ledger, Terminal and Folio" },
        { name: "Install by CLI", note: "One command with the shadcn CLI" },
        ...(latest ? [{ name: "Latest release", note: `${latest.title}, ${formatNoteDate(latest.date)}` }] : []),
      ],
    },
    { title: "Next", status: "In progress", items: roadmap.next },
    { title: "Later", status: "Planned", items: roadmap.later },
  ]
}
