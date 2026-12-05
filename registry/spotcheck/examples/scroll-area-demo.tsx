import { ScrollArea } from "@/registry/spotcheck/components/spotcheck/scroll-area"

const STEPS = ["plan", "search-docs", "read", "run-sql", "summarise", "cite", "check", "respond"]

const LINES = Array.from({ length: 32 }, (_, index) => {
  const step = STEPS[index % STEPS.length]
  const ms = 120 + ((index * 137) % 900)
  const seconds = (index * 0.41).toFixed(2).padStart(5, "0")
  return { time: `00:${seconds}`, step, ms, warn: index % 11 === 7 }
})

export function ScrollAreaDemo() {
  return (
    <ScrollArea label="Run 4812 log" className="h-64 w-full max-w-xl" viewportClassName="p-3">
      <ol className="font-(family-name:--f-mono) text-xs leading-6 tabular-nums">
        {LINES.map((line, index) => (
          <li key={index} className="flex gap-3 whitespace-nowrap">
            <span className="text-mute">{line.time}</span>
            <span className="min-w-0 flex-1 truncate">{line.step}</span>
            <span className={line.warn ? "text-warn" : "text-mute"}>{line.warn ? "slow" : "ok"}</span>
            <span className="w-14 text-right">{line.ms} ms</span>
          </li>
        ))}
      </ol>
    </ScrollArea>
  )
}
