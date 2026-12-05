import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/registry/spotcheck/components/spotcheck/collapsible"

const REQUEST = `POST https://api.example.com/v1/runs
{
  "model": "atlas-2-mini",
  "temperature": 0.2,
  "max_tokens": 1024,
  "tools": ["search-docs", "run-sql"]
}`

export function CollapsibleDemo() {
  return (
    <Collapsible className="w-full max-w-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="spotcheck-label">Run 4812 · 2.4 s · 1,906 tokens</span>
        <CollapsibleTrigger>Raw request</CollapsibleTrigger>
      </div>
      <CollapsiblePanel>
        <pre className="border-ink bg-raise overflow-x-auto border-(length:--rule) p-3 font-(family-name:--f-mono) text-xs leading-relaxed">
          {REQUEST}
        </pre>
      </CollapsiblePanel>
    </Collapsible>
  )
}
