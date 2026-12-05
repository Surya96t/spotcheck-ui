import { Breadcrumb } from "@/registry/spotcheck/components/spotcheck/breadcrumb"

export function BreadcrumbDemo() {
  return (
    <Breadcrumb
      items={[
        { label: "acme-research", href: "#workspace" },
        { label: "Evals", href: "#evals" },
        { label: "support-bot-v3", href: "#suite" },
        { label: "Run 4812" },
      ]}
    />
  )
}
