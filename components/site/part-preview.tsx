import type { ReactNode } from "react"

/* Every part gets its own small static drawing: a miniature of the real thing, drawn on a 240 x 100
   grid that scales to the tile. Colours come only from tokens, so themes and skins carry through. */

const INK = "var(--ink)"
const PAPER = "var(--paper)"
const MUTE = "var(--mute)"
const WASH = "var(--wash)"
const RAISE = "var(--raise)"
const ACC = "var(--accent-ink)"
const OK = "var(--ok)"
const WARN = "var(--warn)"
const BAD = "var(--bad)"

/** See-through tint of a token. */
const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`
/** Opaque mix of a token into paper, for shapes that must hide what is behind them. */
const solid = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, var(--paper))`
const SOFT = tint(INK, 18)
const MID = tint(INK, 45)

type Box = { x: number; y: number; w: number; h: number; fill?: string; line?: string; thin?: boolean; dash?: boolean; o?: number }

/** A rect. Strokes stay at screen pixels however the drawing scales. */
function R({ x, y, w, h, fill = "none", line, thin, dash, o }: Box) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={fill}
      stroke={line}
      strokeWidth={line ? (thin ? 1 : 2) : undefined}
      strokeDasharray={dash ? "4 3" : undefined}
      vectorEffect="non-scaling-stroke"
      opacity={o}
    />
  )
}

/** A ruled panel with the kit's hard offset shadow. */
function P({ d = 5, fill = PAPER, ...box }: Box & { d?: number }) {
  return (
    <>
      <R x={box.x + d} y={box.y + d} w={box.w} h={box.h} fill={INK} />
      <R {...box} fill={fill} line={box.line ?? INK} />
    </>
  )
}

function L({ x1, y1, x2, y2, c = INK, w = 2, dash }: { x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; dash?: boolean }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={dash ? "4 3" : undefined} vectorEffect="non-scaling-stroke" />
}

function Poly({ pts, fill = "none", line, thin }: { pts: string; fill?: string; line?: string; thin?: boolean }) {
  return <polygon points={pts} fill={fill} stroke={line} strokeWidth={line ? (thin ? 1 : 2) : undefined} strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
}

function Path({ d, c = INK, w = 2, fill = "none", dash }: { d: string; c?: string; w?: number; fill?: string; dash?: boolean }) {
  return <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeDasharray={dash ? "4 3" : undefined} vectorEffect="non-scaling-stroke" />
}

type Txt = { x: number; y: number; s?: number; c?: string; a?: "start" | "middle" | "end"; b?: boolean; o?: number; children: ReactNode }

/** Mono text (the svg sets the mono family). */
function T({ x, y, s = 10, c = INK, a, b, o, children }: Txt) {
  return (
    <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={b ? 600 : undefined} opacity={o}>
      {children}
    </text>
  )
}

/** Heavy condensed display text. */
function D({ x, y, s = 20, c = INK, a, o, children }: Txt) {
  return (
    <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} opacity={o} className="spotcheck-display">
      {children}
    </text>
  )
}

/** A row of placeholder text bars. */
function Lines({ x, y, widths, gap = 9, h = 4, c = SOFT }: { x: number; y: number; widths: number[]; gap?: number; h?: number; c?: string }) {
  return (
    <>
      {widths.map((w, i) => (
        <R key={i} x={x} y={y + i * gap} w={w} h={h} fill={c} />
      ))}
    </>
  )
}

/** A bar seen from above and to the left, for the 3D charts. */
function Bar3D({ x, base, h, w = 11, d = 4, color = MID }: { x: number; base: number; h: number; w?: number; d?: number; color?: string }) {
  const top = base - h
  return (
    <>
      <Poly pts={`${x + w},${top} ${x + w + d},${top - d} ${x + w + d},${base - d} ${x + w},${base}`} fill={`color-mix(in srgb, ${color} 70%, var(--ink))`} line={INK} thin />
      <Poly pts={`${x},${top} ${x + w},${top} ${x + w + d},${top - d} ${x + d},${top - d}`} fill={`color-mix(in srgb, ${color} 55%, var(--raise))`} line={INK} thin />
      <R x={x} y={top} w={w} h={h} fill={color} line={INK} thin />
    </>
  )
}

/** A dimmed page behind an overlay. */
function DimPage() {
  return (
    <>
      <Lines x={8} y={8} widths={[90, 200, 170, 190, 120, 200, 150, 180, 100]} gap={10} />
      <R x={0} y={0} w={240} h={100} fill={tint(INK, 28)} />
    </>
  )
}

/** A pointer arrow with its tip at x, y. */
function Cursor({ x, y }: { x: number; y: number }) {
  return <Poly pts={`${x},${y} ${x},${y + 16} ${x + 4},${y + 12} ${x + 7},${y + 18} ${x + 10},${y + 17} ${x + 7},${y + 11} ${x + 12},${y + 11}`} fill={PAPER} line={INK} />
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

const DRAW: Record<string, () => ReactNode> = {
  /* ---------- AI parts ---------- */

  "agent-trace": () => (
    <>
      <L x1={0} y1={6} x2={240} y2={6} />
      {[
        [OK, "search_docs", "refunds", "0.8s"],
        [OK, "read_file", "billing.ts", "0.2s"],
        [ACC, "run_tests", "--watch", "4.1s"],
        [WARN, "edit_file", "…", "—"],
      ].map(([tone, tool, arg, ms], i) => (
        <g key={i}>
          {i === 2 && <R x={0} y={7 + i * 22} w={240} h={21} fill={tint(ACC, 12)} />}
          <R x={6} y={13 + i * 22} w={9} h={9} fill={tone} />
          <T x={24} y={22 + i * 22} s={11} b>
            {tool}
          </T>
          <T x={118} y={22 + i * 22} s={10} c={MUTE}>
            {arg}
          </T>
          <T x={234} y={22 + i * 22} s={10} a="end">
            {ms}
          </T>
          <L x1={0} y1={28 + i * 22} x2={240} y2={28 + i * 22} c={SOFT} w={1} />
        </g>
      ))}
    </>
  ),

  composer: () => (
    <>
      <R x={6} y={4} w={228} h={90} line={INK} />
      <T x={16} y={22} s={11} c={MUTE}>
        Summarise the failing evals…
      </T>
      {[
        [16, "spec.pdf"],
        [86, "runs.csv"],
      ].map(([x, name]) => (
        <g key={name}>
          <R x={x as number} y={32} w={64} h={18} line={INK} thin />
          <T x={(x as number) + 6} y={45} s={9}>
            {name}
          </T>
        </g>
      ))}
      <L x1={6} y1={62} x2={234} y2={62} c={SOFT} w={1} />
      <R x={14} y={68} w={66} h={18} line={INK} thin />
      <T x={20} y={81} s={9}>
        SONNET ▾
      </T>
      <R x={92} y={74} w={80} h={6} fill={WASH} />
      <R x={92} y={74} w={52} h={6} fill={ACC} />
      <T x={178} y={81} s={8} c={MUTE}>
        64%
      </T>
      <R x={206} y={66} w={22} h={22} fill={ACC} line={INK} />
      <Path d="M217 82 V72 M212 77 L217 72 L222 77" c={PAPER} />
    </>
  ),

  "stream-response": () => (
    <>
      <Lines x={8} y={10} widths={[220, 196, 212]} gap={11} h={5} c={MID} />
      <R x={156} y={4} w={10} h={10} fill={ACC} />
      <T x={161} y={12} s={8} c={PAPER} a="middle">
        1
      </T>
      <R x={8} y={43} w={130} h={5} fill={MID} />
      <R x={142} y={41} w={8} h={10} fill={INK} />
      <L x1={0} y1={64} x2={240} y2={64} c={SOFT} w={1} />
      {[
        [8, "1", "docs.rs"],
        [84, "2", "arxiv.org"],
        [168, "3", "rfc"],
      ].map(([x, n, src]) => (
        <g key={n}>
          <R x={x as number} y={72} w={68} h={20} line={INK} thin />
          <R x={x as number} y={72} w={16} h={20} fill={n === "1" ? ACC : INK} />
          <T x={(x as number) + 8} y={86} s={9} c={PAPER} a="middle">
            {n}
          </T>
          <T x={(x as number) + 21} y={86} s={9}>
            {src}
          </T>
        </g>
      ))}
    </>
  ),

  thinking: () => (
    <>
      {range(26).map((i) => {
        const h = 6 + Math.round(44 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)))
        return <R key={i} x={16 + i * 8} y={44 - h / 2} w={5} h={h} fill={i > 15 && i < 20 ? ACC : MID} />
      })}
      <R x={16} y={80} w={8} h={8} fill={ACC} />
      <T x={30} y={88} s={11} b>
        READING FILES
      </T>
      <T x={224} y={88} s={10} c={MUTE} a="end">
        3 / 7
      </T>
    </>
  ),

  "context-budget": () => (
    <>
      <D x={8} y={34} s={34}>
        62%
      </D>
      <T x={72} y={33} s={9} c={MUTE}>
        OF 200K
      </T>
      <R x={176} y={14} w={56} h={18} line={INK} thin />
      <T x={204} y={27} s={8} a="middle">
        COMPACT
      </T>
      <R x={8} y={44} w={224} h={20} line={INK} />
      <R x={8} y={44} w={32} h={20} fill={INK} />
      <R x={40} y={44} w={40} h={20} fill={ACC} />
      <R x={80} y={44} w={68} h={20} fill={tint(ACC, 40)} />
      <L x1={148} y1={44} x2={148} y2={64} />
      {[
        [8, INK, "SYS"],
        [56, ACC, "TOOLS"],
        [116, tint(ACC, 40), "HISTORY"],
        [184, "none", "FREE"],
      ].map(([x, c, label]) => (
        <g key={label}>
          <R x={x as number} y={76} w={8} h={8} fill={c as string} line={INK} thin />
          <T x={(x as number) + 12} y={84} s={8} c={MUTE}>
            {label}
          </T>
        </g>
      ))}
    </>
  ),

  "trace-waterfall": () => (
    <>
      {[
        [20, "0"],
        [86, "200ms"],
        [152, "400ms"],
        [218, "600ms"],
      ].map(([x, label]) => (
        <g key={label}>
          <T x={x as number} y={9} s={8} c={MUTE} a="middle">
            {label}
          </T>
          <L x1={x as number} y1={13} x2={x as number} y2={98} c={SOFT} w={1} dash />
        </g>
      ))}
      <L x1={0} y1={13} x2={240} y2={13} />
      {[
        [20, 200, INK],
        [26, 64, MID],
        [32, 38, ACC],
        [92, 112, WARN],
        [98, 40, MID],
        [140, 58, ACC],
      ].map(([x, w, c], i) => (
        <R key={i} x={x as number} y={19 + i * 13} w={w as number} h={8} fill={c as string} />
      ))}
    </>
  ),

  "model-race": () => (
    <>
      <L x1={214} y1={2} x2={214} y2={98} dash />
      {[
        ["opus", 158, "4.1s"],
        ["sonnet", 214, "2.8s"],
        ["haiku", 182, "3.3s"],
        ["gpt-5", 120, "5.6s"],
      ].map(([name, end, time], i) => {
        const y = 10 + i * 23
        const win = end === 214
        return (
          <g key={name as string}>
            <T x={4} y={y + 10} s={9} b={win}>
              {name}
            </T>
            <L x1={50} y1={y + 6} x2={214} y2={y + 6} c={SOFT} w={1} />
            <R x={50} y={y} w={(end as number) - 50} h={12} fill={win ? ACC : MID} />
            {win ? (
              <>
                <R x={218} y={y} w={18} h={12} fill={INK} />
                <T x={227} y={y + 9} s={7} c={PAPER} a="middle">
                  1ST
                </T>
              </>
            ) : (
              <T x={(end as number) + 4} y={y + 10} s={8} c={MUTE}>
                {time}
              </T>
            )}
          </g>
        )
      })}
    </>
  ),

  "eval-matrix": () => (
    <>
      {["opus", "sonnet", "haiku", "gpt-5"].map((model, i) => (
        <g key={model}>
          <T x={4} y={18 + i * 22} s={9}>
            {model}
          </T>
          {range(7).map((j) => {
            const score = 15 + ((i * 37 + j * 23 + i * j * 11) % 80)
            return <R key={j} x={54 + j * 26} y={6 + i * 22} w={24} h={20} fill={solid(ACC, score)} line={i === 1 && j === 4 ? INK : undefined} />
          })}
        </g>
      ))}
    </>
  ),

  "diff-review": () => (
    <>
      <R x={0} y={0} w={22} h={100} fill={WASH} />
      {[
        [" ", 150],
        ["-", 170],
        ["-", 120],
        ["+", 182],
        ["+", 140],
        [" ", 96],
      ].map(([sign, w], i) => {
        const y = 4 + i * 15
        const tone = sign === "-" ? BAD : sign === "+" ? OK : undefined
        return (
          <g key={i}>
            {tone && <R x={22} y={y} w={218} h={14} fill={tint(tone, 16)} />}
            <T x={11} y={y + 11} s={8} c={MUTE} a="middle">
              {12 + i}
            </T>
            <T x={28} y={y + 11} s={10} c={tone ?? MUTE} b>
              {sign}
            </T>
            <R x={40} y={y + 5} w={w as number} h={5} fill={tone ? tint(tone, 70) : SOFT} />
          </g>
        )
      })}
      <R x={196} y={4} w={18} h={14} fill={OK} />
      <Path d="M200 11 L204 15 L210 8" c={PAPER} />
      <R x={217} y={4} w={18} h={14} line={BAD} />
      <Path d="M222 7 L230 15 M230 7 L222 15" c={BAD} />
    </>
  ),

  "embedding-space": () => {
    const dots = [
      [36, 70, 0], [58, 52, 0], [80, 74, 0], [96, 40, 0], [70, 30, 0], [120, 66, 0], [108, 22, 0], [140, 50, 0],
      [200, 72, 0], [214, 46, 0], [186, 22, 0], [164, 36, 1], [176, 44, 1], [160, 50, 1], [184, 58, 0],
    ] as const
    return (
      <>
        <Poly pts="14,94 168,94 226,64 72,64" line={SOFT} thin />
        {[1, 2, 3].map((k) => (
          <L key={k} x1={14 + k * 38.5} y1={94} x2={72 + k * 38.5} y2={64} c={SOFT} w={1} />
        ))}
        {dots.map(([x, y, hit], i) => (
          <g key={i}>
            <L x1={x} y1={y} x2={x} y2={y + 14} c={SOFT} w={1} />
            {hit ? <L x1={132} y1={16} x2={x} y2={y} c={ACC} w={1.5} /> : null}
            <rect x={x - 3} y={y - 3} width={6} height={6} fill={hit ? ACC : MID} />
          </g>
        ))}
        <R x={126} y={10} w={12} h={12} fill={INK} />
        <T x={142} y={14} s={8} b>
          QUERY
        </T>
        <T x={190} y={36} s={8} c={ACC}>
          .92
        </T>
      </>
    )
  },

  "stamp-approval": () => (
    <>
      <R x={14} y={8} w={212} h={84} line={INK} />
      <T x={24} y={24} s={8} c={MUTE}>
        TOOL CALL · SHELL
      </T>
      <T x={24} y={42} s={13} b>
        rm -rf ./build
      </T>
      <Lines x={24} y={52} widths={[90, 60]} gap={8} />
      <g transform="rotate(-12 166 66)">
        <R x={112} y={50} w={108} h={32} line={OK} />
        <R x={116} y={54} w={100} h={24} line={OK} thin />
        <D x={166} y={74} s={21} c={OK} a="middle">
          APPROVED
        </D>
      </g>
    </>
  ),

  "swipe-review": () => (
    <>
      <R x={70} y={16} w={100} h={74} fill={RAISE} line={INK} />
      <T x={36} y={56} s={16} c={tint(BAD, 50)} a="middle">
        ✕
      </T>
      <g transform="rotate(10 120 96) translate(26 0)">
        <P x={70} y={8} w={100} h={74} />
        <Lines x={80} y={30} widths={[78, 60, 72]} gap={9} />
        <R x={80} y={14} w={44} h={12} line={OK} />
        <T x={102} y={23} s={8} c={OK} a="middle" b>
          ACCEPT
        </T>
      </g>
      <Path d="M200 74 H226 M219 67 L226 74 L219 81" c={OK} />
    </>
  ),

  "run-receipt": () => {
    const teeth = range(12)
      .map((i) => `${180 - i * 10},${i % 2 ? 92 : 98}`)
      .join(" ")
    return (
      <>
        <Poly pts={`60,0 180,0 ${teeth} 60,92`} fill={RAISE} line={INK} />
        <T x={120} y={14} s={9} a="middle" b>
          RUN #482
        </T>
        {[
          ["TOKENS", "12,480"],
          ["TOOLS", "7"],
          ["TIME", "4.1s"],
        ].map(([k, v], i) => (
          <g key={k}>
            <T x={68} y={32 + i * 12} s={8} c={MUTE}>
              {k}
            </T>
            <T x={172} y={32 + i * 12} s={8} a="end">
              {v}
            </T>
          </g>
        ))}
        <L x1={66} y1={62} x2={174} y2={62} w={1} dash />
        <T x={68} y={78} s={10} b>
          TOTAL
        </T>
        <T x={172} y={78} s={10} a="end" b>
          $0.42
        </T>
      </>
    )
  },

  "chat-screen": () => (
    <>
      <R x={2} y={2} w={236} h={96} line={INK} />
      <L x1={64} y1={2} x2={64} y2={98} />
      {range(4).map((i) => (
        <g key={i}>
          {i === 1 && <R x={3} y={3 + i * 22} w={60} h={21} fill={tint(ACC, 18)} />}
          <R x={10} y={10 + i * 22} w={i === 1 ? 44 : 36} h={4} fill={i === 1 ? ACC : MID} />
          <R x={10} y={17 + i * 22} w={28} h={3} fill={SOFT} />
        </g>
      ))}
      <R x={150} y={10} w={80} h={16} fill={INK} />
      <R x={156} y={16} w={52} h={4} fill={PAPER} />
      <Lines x={72} y={34} widths={[140, 120, 132]} gap={8} c={MID} />
      <R x={72} y={74} w={160} h={18} line={INK} />
      <R x={214} y={74} w={18} h={18} fill={ACC} line={INK} />
      <Path d="M223 88 V79 M219 83 L223 79 L227 83" c={PAPER} />
    </>
  ),

  "settings-screen": () => (
    <>
      <R x={2} y={2} w={236} h={96} line={INK} />
      <L x1={62} y1={2} x2={62} y2={98} />
      {range(4).map((i) => (
        <g key={i}>
          {i === 0 && <R x={3} y={14} w={58} h={14} fill={INK} />}
          <R x={10} y={19 + i * 16} w={i === 0 ? 36 : 30} h={4} fill={i === 0 ? PAPER : MID} />
        </g>
      ))}
      <D x={72} y={22} s={14}>
        SETTINGS
      </D>
      <R x={72} y={38} w={70} h={4} fill={MID} />
      <R x={202} y={32} w={28} h={14} fill={ACC} line={INK} thin />
      <R x={216} y={35} w={11} h={8} fill={PAPER} />
      <L x1={72} y1={52} x2={230} y2={52} c={SOFT} w={1} />
      <R x={72} y={62} w={56} h={4} fill={MID} />
      <R x={170} y={56} w={60} h={16} line={INK} thin />
      <T x={222} y={68} s={8} a="end">
        ▾
      </T>
      <L x1={72} y1={78} x2={230} y2={78} c={SOFT} w={1} />
      <R x={72} y={86} w={48} h={4} fill={MID} />
      <R x={170} y={82} w={60} h={12} line={INK} thin />
      <R x={190} y={82} w={20} h={12} fill={INK} />
    </>
  ),

  "app-frame": () => (
    <>
      <P x={8} y={4} w={222} h={88} fill={RAISE} />
      <L x1={8} y1={22} x2={230} y2={22} />
      {[16, 27, 38].map((x) => (
        <R key={x} x={x} y={10} w={6} h={6} line={INK} thin />
      ))}
      <T x={119} y={17} s={8} c={MUTE} a="middle">
        spotcheck.app/runs
      </T>
      <L x1={60} y1={22} x2={60} y2={92} c={SOFT} w={1} />
      <Lines x={16} y={32} widths={[34, 28, 36, 24]} gap={10} c={MID} />
      <R x={70} y={32} w={150} h={26} fill={WASH} />
      <Lines x={70} y={66} widths={[150, 120, 136]} gap={8} />
    </>
  ),

  /* ---------- Data and charts ---------- */

  "bar-terrain": () => {
    const bars: ReactNode[] = []
    for (let i = 4; i >= 0; i--) {
      for (let j = 0; j < 10; j++) {
        const bump = Math.exp(-((j - 5) ** 2 + (i - 2) ** 2) / 5)
        const h = 6 + Math.round(34 * bump)
        bars.push(<Bar3D key={`${i}-${j}`} x={14 + j * 18 + i * 9} base={96 - i * 10} h={h} color={i === 2 && j === 5 ? ACC : solid(INK, 18 + i * 6)} />)
      }
    }
    return <>{bars}</>
  },

  "linked-bars": () => (
    <>
      {range(4).map((i) => (
        <g key={i}>
          {i === 2 && <R x={0} y={14 + i * 20} w={96} h={19} fill={tint(ACC, 18)} />}
          <T x={4} y={27 + i * 20} s={9} c={i === 2 ? ACC : INK} b={i === 2}>
            {["EU", "US", "APAC", "LATAM"][i]}
          </T>
          <T x={92} y={27 + i * 20} s={9} a="end">
            {["42", "61", "88", "27"][i]}
          </T>
          <L x1={0} y1={33 + i * 20} x2={96} y2={33 + i * 20} c={SOFT} w={1} />
        </g>
      ))}
      <L x1={0} y1={13} x2={96} y2={13} />
      <L x1={96} y1={64} x2={190} y2={64} c={ACC} w={1} dash />
      {[42, 61, 88, 27].map((v, i) => (
        <Bar3D key={i} x={122 + i * 28} base={94} h={v * 0.8} w={16} d={6} color={i === 2 ? ACC : solid(INK, 30)} />
      ))}
    </>
  ),

  "draw-chart": () => (
    <>
      <D x={6} y={28} s={28}>
        1,284
      </D>
      <T x={76} y={27} s={10} c={OK}>
        +18%
      </T>
      {[50, 70].map((y) => (
        <L key={y} x1={6} y1={y} x2={234} y2={y} c={SOFT} w={1} dash />
      ))}
      <L x1={6} y1={94} x2={234} y2={94} />
      <Path d="M6 84 L42 74 L78 80 L114 60 L150 64 L176 40" c={ACC} w={2.5} />
      <Path d="M176 40 L204 46 L234 30" c={MID} w={1} dash />
      {([
        [42, 74],
        [78, 80],
        [114, 60],
        [150, 64],
        [176, 40],
      ] as const).map(([x, y]) => (
        <rect key={x} x={x - 3} y={y - 3} width={6} height={6} fill={x === 176 ? ACC : PAPER} stroke={ACC} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      ))}
    </>
  ),

  sparkline: () => (
    <>
      <Path d="M24 66 L40 58 L56 62 L72 48 L88 54 L104 40 L120 46 L136 32 L152 38 L168 28" c={INK} />
      <R x={164} y={24} w={8} h={8} fill={ACC} />
      <D x={184} y={40} s={20}>
        4.2K
      </D>
      <T x={184} y={54} s={9} c={OK}>
        +12%
      </T>
    </>
  ),

  chart: () => (
    <>
      {[20, 44, 68].map((y) => (
        <g key={y}>
          <L x1={28} y1={y} x2={234} y2={y} c={SOFT} w={1} dash />
          <T x={22} y={y + 3} s={7} c={MUTE} a="end">
            {(92 - y) / 2}
          </T>
        </g>
      ))}
      <L x1={28} y1={92} x2={234} y2={92} />
      {[46, 60, 38, 70, 54].map((v, i) => (
        <g key={i}>
          <R x={40 + i * 40} y={92 - v} w={13} h={v} fill={MID} />
          <R x={54 + i * 40} y={92 - v * 0.7 - 8} w={13} h={v * 0.7 + 8} fill={ACC} />
        </g>
      ))}
      <Path d="M47 36 L87 26 L127 44 L167 16 L207 30" c={INK} w={1.5} />
      <R x={176} y={4} w={7} h={7} fill={MID} />
      <R x={206} y={4} w={7} h={7} fill={ACC} />
      <T x={186} y={11} s={7} c={MUTE}>
        IN
      </T>
      <T x={216} y={11} s={7} c={MUTE}>
        OUT
      </T>
    </>
  ),

  "ripple-heatmap": () => (
    <>
      {range(7).map((r) =>
        range(16).map((c) => {
          const d = Math.hypot(r - 3, (c - 7) * 0.8)
          const level = d === 0 ? 1 : Math.max(0, Math.cos(d * 1.5)) * Math.exp(-d / 5)
          return <R key={`${r}-${c}`} x={8 + c * 14} y={2 + r * 14} w={13} h={13} fill={solid(ACC, 6 + Math.round(level * 86))} line={d === 0 ? INK : undefined} />
        }),
      )}
    </>
  ),

  "fold-report": () => (
    <>
      <R x={10} y={2} w={220} h={18} line={INK} />
      <T x={18} y={15} s={9}>
        SUMMARY
      </T>
      <T x={222} y={15} s={11} a="end">
        +
      </T>
      <R x={10} y={22} w={220} h={18} fill={INK} />
      <T x={18} y={35} s={9} c={PAPER}>
        FAILURES
      </T>
      <T x={222} y={35} s={11} c={PAPER} a="end">
        −
      </T>
      <Poly pts="10,40 230,40 222,56 18,56" fill={RAISE} line={INK} thin />
      <Lines x={28} y={45} widths={[120, 90]} gap={6} h={3} c={MID} />
      <Poly pts="18,56 222,56 230,68 10,68" fill={solid(INK, 16)} line={INK} thin />
      <Poly pts="10,68 230,68 224,76 16,76" fill={solid(INK, 30)} line={INK} thin />
      <R x={10} y={80} w={220} h={18} line={INK} />
      <T x={18} y={93} s={9}>
        COSTS
      </T>
      <T x={222} y={93} s={11} a="end">
        +
      </T>
    </>
  ),

  "ledger-table": () => (
    <>
      <R x={0} y={2} w={240} h={22} fill={INK} />
      <D x={30} y={20} s={17} c={PAPER}>
        RUNS
      </D>
      <T x={150} y={17} s={8} c={PAPER}>
        COST ▲
      </T>
      <T x={234} y={17} s={8} c={PAPER} a="end">
        TIME
      </T>
      <L x1={22} y1={24} x2={22} y2={98} />
      {range(4).map((i) => (
        <g key={i}>
          <T x={11} y={38 + i * 18} s={8} c={MUTE} a="middle">
            {`0${i + 1}`}
          </T>
          <R x={30} y={33 + i * 18} w={[90, 70, 100, 60][i] ?? 0} h={4} fill={MID} />
          <T x={150} y={39 + i * 18} s={9} c={ACC}>
            {["$0.42", "$0.38", "$0.31", "$0.12"][i]}
          </T>
          <T x={234} y={39 + i * 18} s={9} a="end">
            {["4.1s", "2.8s", "3.3s", "1.9s"][i]}
          </T>
          <L x1={0} y1={44 + i * 18} x2={240} y2={44 + i * 18} c={SOFT} w={1} />
        </g>
      ))}
    </>
  ),

  "entry-list": () => (
    <>
      {range(4).map((i) => {
        const slide = i === 3 ? 34 : 0
        return (
          <g key={i} opacity={i === 3 ? 0.4 : 1}>
            <T x={6 + slide} y={18 + i * 23} s={9} c={MUTE}>
              {`12:0${i + 1}`}
            </T>
            <R x={48 + slide} y={12 + i * 23} w={[100, 80, 110, 90][i] ?? 0} h={5} fill={MID} />
            <T x={234 + slide} y={18 + i * 23} s={10} a="end" c={i === 1 ? BAD : OK}>
              {["+$4.20", "−$1.10", "+$0.80", "+$2.40"][i]}
            </T>
            <L x1={slide} y1={26 + i * 23} x2={240} y2={26 + i * 23} c={i === 3 ? SOFT : INK} w={i === 3 ? 1 : 2} />
          </g>
        )
      })}
    </>
  ),

  "kv-row": () => (
    <>
      <L x1={0} y1={6} x2={240} y2={6} />
      {[
        ["MODEL", "sonnet-4.5"],
        ["TOKENS", "12,480"],
        ["LATENCY", "1.4s"],
        ["COST", "$0.42"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={4} y={24 + i * 23} s={9} c={MUTE}>
            {k}
          </T>
          <T x={236} y={24 + i * 23} s={11} a="end" b={i === 3}>
            {v}
          </T>
          <L x1={0} y1={30 + i * 23} x2={240} y2={30 + i * 23} c={i === 3 ? INK : SOFT} w={i === 3 ? 2 : 1} />
        </g>
      ))}
    </>
  ),

  /* ---------- Motion ---------- */

  "roll-number": () => (
    <>
      <defs>
        <clipPath id="part-preview-roll">
          <rect x={148} y={38} width={32} height={46} />
        </clipPath>
      </defs>
      {[
        [30, "$"],
        [58, "1"],
        [86, "2"],
        [108, ","],
        [124, "4"],
        [200, "0"],
      ].map(([x, ch]) => (
        <D key={x} x={x as number} y={82} s={58} a="middle">
          {ch}
        </D>
      ))}
      <g clipPath="url(#part-preview-roll)">
        <D x={164} y={62} s={58} a="middle" c={ACC}>
          7
        </D>
        <D x={164} y={108} s={58} a="middle" c={ACC}>
          8
        </D>
      </g>
      <R x={148} y={38} w={32} h={46} line={ACC} />
    </>
  ),

  "scramble-text": () => (
    <>
      <D x={14} y={66} s={46}>
        DECOD
        <tspan fill={MUTE}>▓▒░</tspan>
      </D>
      <R x={14} y={74} w={98} h={4} fill={ACC} />
      <R x={112} y={74} w={60} h={4} fill={SOFT} />
    </>
  ),

  "split-flap": () => (
    <>
      <T x={8} y={14} s={8} c={MUTE}>
        DEPARTURES · JOBS
      </T>
      {"EVAL 4B".split("").map((ch, i) => {
        const x = 8 + i * 32
        const flipping = i === 5
        return (
          <g key={i}>
            <R x={x} y={24} w={28} h={50} fill={INK} />
            <D x={x + 14} y={64} s={36} c={PAPER} a="middle">
              {ch}
            </D>
            {flipping && <Poly pts={`${x - 4},34 ${x + 32},34 ${x + 28},49 ${x},49`} fill={solid(INK, 75)} line={ACC} thin />}
            <L x1={x} y1={49} x2={x + 28} y2={49} c={PAPER} w={2} />
          </g>
        )
      })}
      <T x={8} y={90} s={8} c={MUTE}>
        GATE
      </T>
      <T x={232} y={90} s={8} c={OK} a="end">
        ON TIME
      </T>
    </>
  ),

  marquee: () => (
    <>
      <L x1={0} y1={22} x2={240} y2={22} />
      <L x1={0} y1={80} x2={240} y2={80} />
      <D x={-24} y={70} s={46}>
        {"SHIP\u2002FAST\u2002"}
        <tspan fill={ACC}>✦</tspan>
        {"\u2002SHIP\u2002FAST\u2002"}
        <tspan fill={ACC}>✦</tspan>
      </D>
    </>
  ),

  coverflow: () => {
    const side = (x0: number, x1: number, near: number, far: number, fill: string) => (
      <Poly pts={`${x0},${50 - far} ${x1},${50 - near} ${x1},${50 + near} ${x0},${50 + far}`} fill={fill} line={INK} />
    )
    return (
      <>
        <L x1={0} y1={96} x2={240} y2={96} c={SOFT} w={1} />
        {side(8, 40, 30, 22, solid(INK, 10))}
        {side(232, 200, 30, 22, solid(INK, 10))}
        {side(44, 84, 36, 28, solid(INK, 20))}
        {side(196, 156, 36, 28, solid(INK, 20))}
        <P x={88} y={8} w={64} h={84} fill={RAISE} d={4} />
        <R x={96} y={16} w={48} h={40} fill={ACC} />
        <Lines x={96} y={64} widths={[44, 30]} gap={8} c={MID} />
      </>
    )
  },

  "cube-tabs": () => (
    <>
      <Poly pts="40,28 104,28 128,10 64,10" fill={solid(INK, 12)} line={INK} />
      <Poly pts="104,28 128,10 128,74 104,92" fill={solid(INK, 26)} line={INK} />
      <Poly pts="40,28 104,28 104,92 40,92" fill={RAISE} line={INK} />
      <D x={72} y={68} s={22} a="middle" c={ACC}>
        PLAN
      </D>
      <g transform="translate(117 56) skewY(-37)">
        <T x={0} y={0} s={9} a="middle" c={MUTE}>
          RUN
        </T>
      </g>
      {["PLAN", "RUN", "LOGS", "COST"].map((label, i) => (
        <g key={label}>
          <T x={156} y={22 + i * 20} s={10} c={i === 0 ? INK : MUTE} b={i === 0}>
            {label}
          </T>
          {i === 0 && <R x={146} y={14} w={4} h={10} fill={ACC} />}
        </g>
      ))}
    </>
  ),

  "tilt-card": () => (
    <>
      <Poly pts="56,24 192,10 202,96 50,88" fill={INK} />
      <Poly pts="48,16 184,4 194,90 42,82" fill={WASH} line={INK} />
      <Poly pts="64,26 168,18 172,58 62,62" fill={ACC} />
      <Lines x={64} y={70} widths={[80, 56]} gap={7} c={MID} />
      <ellipse cx={156} cy={22} rx={26} ry={12} fill={RAISE} opacity={0.85} />
    </>
  ),

  "magnetic-button": () => (
    <>
      <R x={52} y={40} w={104} h={34} line={MID} thin dash />
      <P x={68} y={30} w={104} h={34} fill={ACC} d={5} />
      <D x={114} y={54} s={18} c={PAPER} a="middle">
        SEND
      </D>
      <Path d="M168 40 L186 32" c={MID} w={1} dash />
      <Cursor x={190} y={24} />
    </>
  ),

  "hold-button": () => (
    <>
      <P x={24} y={28} w={186} h={40} />
      <R x={24} y={28} w={116} h={40} fill={tint(BAD, 75)} />
      <R x={24} y={28} w={186} h={40} line={INK} />
      <D x={117} y={55} s={19} a="middle">
        HOLD TO DELETE
      </D>
      <T x={24} y={88} s={9} c={MUTE}>
        1.2s / 2s
      </T>
    </>
  ),

  "drum-picker": () => (
    <>
      <R x={60} y={2} w={120} h={96} line={INK} />
      <R x={60} y={38} w={120} h={24} fill={tint(ACC, 14)} />
      <L x1={60} y1={38} x2={180} y2={38} />
      <L x1={60} y1={62} x2={180} y2={62} />
      <Poly pts="54,44 60,50 54,56" fill={ACC} />
      <D x={120} y={58} s={20} a="middle">
        20 MIN
      </D>
      <D x={120} y={31} s={13} a="middle" o={0.5}>
        15 MIN
      </D>
      <D x={120} y={14} s={9} a="middle" o={0.25}>
        10 MIN
      </D>
      <D x={120} y={78} s={13} a="middle" o={0.5}>
        30 MIN
      </D>
      <D x={120} y={93} s={9} a="middle" o={0.25}>
        45 MIN
      </D>
    </>
  ),

  "detent-slider": () => (
    <>
      <D x={120} y={24} s={18} a="middle">
        0.6
      </D>
      <L x1={20} y1={52} x2={220} y2={52} c={SOFT} w={4} />
      <L x1={20} y1={52} x2={140} y2={52} c={ACC} w={4} />
      {range(6).map((i) => (
        <g key={i}>
          <L x1={20 + i * 40} y1={42} x2={20 + i * 40} y2={62} c={i <= 3 ? INK : MID} w={2} />
          <T x={20 + i * 40} y={80} s={8} c={MUTE} a="middle">
            {i === 0 ? "0" : i === 5 ? "1" : `.${i * 2}`}
          </T>
        </g>
      ))}
      <R x={140} y={38} w={16} h={28} line={MID} thin dash />
      <P x={132} y={38} w={16} h={28} d={3} />
    </>
  ),

  "scrub-input": () => (
    <>
      <T x={50} y={22} s={9} c={MUTE}>
        TEMPERATURE
      </T>
      <R x={50} y={28} w={140} h={34} line={INK} />
      <T x={60} y={50} s={14} c={MUTE}>
        ‹
      </T>
      <T x={180} y={50} s={14} c={MUTE} a="end">
        ›
      </T>
      <D x={120} y={55} s={26} a="middle">
        0.72
      </D>
      {range(25).map((i) => (
        <L key={i} x1={48 + i * 6} y1={70} x2={48 + i * 6} y2={i === 12 ? 92 : i % 4 === 0 ? 82 : 76} c={i === 12 ? ACC : MID} w={i === 12 ? 2 : 1} />
      ))}
      <Path d="M200 45 H228 M205 40 L200 45 L205 50 M223 40 L228 45 L223 50" c={ACC} />
    </>
  ),

  /* ---------- Controls ---------- */

  button: () => (
    <>
      <P x={58} y={28} w={124} h={40} fill={ACC} d={6} />
      <D x={120} y={56} s={22} c={PAPER} a="middle">
        RUN EVAL
      </D>
    </>
  ),

  switch: () => (
    <>
      <R x={52} y={30} w={56} h={28} fill={ACC} line={INK} />
      <R x={84} y={34} w={20} h={20} fill={PAPER} line={INK} />
      <R x={132} y={30} w={56} h={28} line={INK} />
      <R x={136} y={34} w={20} h={20} fill={INK} />
      <T x={80} y={78} s={9} a="middle">
        ON
      </T>
      <T x={160} y={78} s={9} c={MUTE} a="middle">
        OFF
      </T>
    </>
  ),

  checkbox: () => (
    <>
      {["Stream tokens", "Cache prompts", "Log traces"].map((label, i) => (
        <g key={label}>
          <R x={44} y={14 + i * 26} w={16} h={16} fill={i < 2 ? ACC : "none"} line={INK} />
          {i < 2 && <Path d={`M48 ${22 + i * 26} L51 ${26 + i * 26} L57 ${18 + i * 26}`} c={PAPER} />}
          <T x={70} y={27 + i * 26} s={11}>
            {label}
          </T>
        </g>
      ))}
    </>
  ),

  "radio-group": () => (
    <>
      {["Fast", "Balanced", "Thorough"].map((label, i) => (
        <g key={label}>
          <R x={58} y={14 + i * 26} w={16} h={16} line={INK} />
          {i === 1 && <R x={62} y={18 + i * 26} w={8} h={8} fill={ACC} />}
          <T x={84} y={27 + i * 26} s={11} b={i === 1}>
            {label}
          </T>
        </g>
      ))}
    </>
  ),

  segmented: () => (
    <>
      <R x={20} y={34} w={200} h={32} line={INK} />
      <R x={86} y={34} w={68} h={32} fill={INK} />
      <L x1={86} y1={34} x2={86} y2={66} />
      <L x1={154} y1={34} x2={154} y2={66} />
      {[
        [53, "DAY"],
        [120, "WEEK"],
        [187, "MONTH"],
      ].map(([x, label]) => (
        <T key={label} x={x as number} y={54} s={10} c={label === "WEEK" ? PAPER : INK} a="middle" b={label === "WEEK"}>
          {label}
        </T>
      ))}
    </>
  ),

  tabs: () => (
    <>
      <D x={16} y={50} s={20}>
        OVERVIEW
      </D>
      <D x={110} y={50} s={20} c={MUTE}>
        RUNS
      </D>
      <D x={160} y={50} s={20} c={MUTE}>
        COSTS
      </D>
      <L x1={0} y1={64} x2={240} y2={64} />
      <R x={14} y={57} w={80} h={6} fill={ACC} />
      <Lines x={16} y={76} widths={[180, 130]} gap={9} />
    </>
  ),

  toggle: () => (
    <>
      <R x={64} y={28} w={44} h={42} fill={INK} />
      <D x={86} y={58} s={24} c={PAPER} a="middle">
        B
      </D>
      <P x={132} y={28} w={44} h={42} d={4} />
      <D x={154} y={58} s={24} a="middle">
        B
      </D>
      <T x={86} y={88} s={8} a="middle">
        PRESSED
      </T>
      <T x={156} y={88} s={8} c={MUTE} a="middle">
        OFF
      </T>
    </>
  ),

  "toggle-group": () => (
    <>
      <R x={48} y={32} w={144} h={36} line={INK} />
      <R x={48} y={32} w={36} h={36} fill={INK} />
      {[1, 2, 3].map((i) => (
        <L key={i} x1={48 + i * 36} y1={32} x2={48 + i * 36} y2={68} />
      ))}
      {range(4).map((i) =>
        [0, 1, 2].map((r) => {
          const w = r === 1 ? 14 : 20
          const left = [0, (20 - w) / 2, 20 - w, 0][i] ?? 0
          return <R key={`${i}-${r}`} x={56 + i * 36 + left} y={41 + r * 7} w={i === 3 ? 20 : w} h={3} fill={i === 0 ? PAPER : INK} />
        }),
      )}
    </>
  ),

  field: () => (
    <>
      <T x={24} y={20} s={9} c={MUTE}>
        EMAIL
      </T>
      <T x={216} y={20} s={9} c={MUTE} a="end">
        7 / 64
      </T>
      <T x={24} y={48} s={15}>
        ada@lab
      </T>
      <R x={89} y={35} w={2} h={16} fill={ACC} />
      <L x1={24} y1={58} x2={216} y2={58} c={BAD} />
      <T x={24} y={76} s={9} c={BAD}>
        Add a domain, like .com
      </T>
    </>
  ),

  label: () => (
    <>
      <D x={24} y={36} s={22}>
        API KEY<tspan fill={BAD}>*</tspan>
      </D>
      <T x={216} y={34} s={8} c={MUTE} a="end">
        REQUIRED
      </T>
      <R x={24} y={46} w={192} h={28} line={SOFT} />
      <R x={34} y={58} w={90} h={4} fill={SOFT} />
      <Path d="M60 40 V46" c={ACC} w={1} dash />
    </>
  ),

  "input-group": () => (
    <>
      <T x={12} y={28} s={9} c={MUTE}>
        WEBHOOK URL
      </T>
      <R x={12} y={36} w={216} h={30} line={INK} />
      <R x={12} y={36} w={58} h={30} fill={WASH} />
      <L x1={70} y1={36} x2={70} y2={66} />
      <T x={41} y={55} s={9} c={MUTE} a="middle">
        https://
      </T>
      <T x={78} y={55} s={10}>
        hooks.dev/run
      </T>
      <R x={178} y={36} w={50} h={30} fill={INK} />
      <T x={203} y={55} s={9} c={PAPER} a="middle" b>
        COPY
      </T>
    </>
  ),

  "otp-field": () => (
    <>
      {range(6).map((i) => {
        const x = i < 3 ? 14 + i * 32 : 134 + (i - 3) * 32
        return (
          <g key={i}>
            <R x={x} y={30} w={26} h={36} line={i === 4 ? ACC : INK} />
            {i < 4 && (
              <D x={x + 13} y={58} s={24} a="middle">
                {"4821"[i]}
              </D>
            )}
            {i === 4 && <R x={x + 12} y={38} w={2} h={20} fill={ACC} />}
          </g>
        )
      })}
      <L x1={112} y1={48} x2={124} y2={48} c={MID} />
    </>
  ),

  slider: () => (
    <>
      <L x1={24} y1={60} x2={216} y2={60} c={SOFT} w={6} />
      <L x1={24} y1={60} x2={140} y2={60} c={ACC} w={6} />
      <P x={132} y={50} w={18} h={20} d={3} />
      <R x={124} y={16} w={34} h={20} fill={INK} />
      <Poly pts="136,36 146,36 141,42" fill={INK} />
      <T x={141} y={30} s={10} c={PAPER} a="middle" b>
        64
      </T>
      <T x={24} y={86} s={8} c={MUTE}>
        0
      </T>
      <T x={216} y={86} s={8} c={MUTE} a="end">
        100
      </T>
    </>
  ),

  select: () => (
    <>
      <R x={40} y={4} w={160} h={24} line={INK} />
      <T x={48} y={20} s={10}>
        sonnet-4.5
      </T>
      <L x1={176} y1={4} x2={176} y2={28} c={SOFT} w={1} />
      <T x={188} y={20} s={10} a="middle">
        ▾
      </T>
      <P x={40} y={32} w={160} h={60} d={4} />
      {["opus-4.5", "sonnet-4.5", "haiku-4.5"].map((m, i) => (
        <g key={m}>
          {i === 1 && <R x={41} y={52} w={158} h={20} fill={tint(ACC, 16)} />}
          <T x={50} y={46 + i * 20} s={10} b={i === 1}>
            {m}
          </T>
        </g>
      ))}
      <Path d="M178 62 L182 66 L189 58" c={ACC} />
    </>
  ),

  combobox: () => (
    <>
      <R x={30} y={4} w={180} h={24} line={ACC} />
      <T x={38} y={20} s={11}>
        son
      </T>
      <R x={60} y={10} w={2} h={13} fill={ACC} />
      <P x={30} y={32} w={180} h={60} d={4} />
      {["sonnet-4.5", "sonata-mini", "sonic-2"].map((m, i) => (
        <g key={m}>
          {i === 0 && <R x={31} y={33} w={178} h={19} fill={INK} />}
          <T x={40} y={46 + i * 20} s={10} c={i === 0 ? PAPER : INK}>
            <tspan fontWeight={700} fill={i === 0 ? PAPER : ACC} textDecoration="underline">
              son
            </tspan>
            {m.slice(3)}
          </T>
        </g>
      ))}
    </>
  ),

  "dropdown-menu": () => (
    <>
      <R x={20} y={4} w={90} h={22} fill={INK} />
      <T x={65} y={19} s={9} c={PAPER} a="middle" b>
        ACTIONS ▾
      </T>
      <P x={20} y={30} w={140} h={64} d={4} />
      <T x={30} y={45} s={10}>
        Rename
      </T>
      <R x={21} y={50} w={138} h={18} fill={tint(ACC, 16)} />
      <T x={30} y={63} s={10}>
        Duplicate
      </T>
      <T x={152} y={63} s={8} c={MUTE} a="end">
        ⌘D
      </T>
      <L x1={21} y1={72} x2={159} y2={72} c={SOFT} w={1} />
      <T x={30} y={87} s={10} c={BAD}>
        Delete
      </T>
    </>
  ),

  "command-palette": () => (
    <>
      <P x={20} y={2} w={200} h={92} d={4} />
      <T x={30} y={18} s={11} c={ACC} b>
        ›
      </T>
      <T x={42} y={18} s={11}>
        deploy
      </T>
      <R x={84} y={8} w={2} h={13} fill={ACC} />
      <L x1={20} y1={26} x2={220} y2={26} />
      <T x={30} y={38} s={7} c={MUTE}>
        ACTIONS
      </T>
      {["Deploy preview", "Deploy to prod", "Roll back"].map((label, i) => (
        <g key={label}>
          {i === 0 && <R x={21} y={42} w={198} h={16} fill={INK} />}
          <T x={30} y={54 + i * 16} s={9} c={i === 0 ? PAPER : INK}>
            {label}
          </T>
          <R x={190} y={45 + i * 16} w={22} h={11} line={i === 0 ? PAPER : MID} thin />
          <T x={201} y={53 + i * 16} s={7} c={i === 0 ? PAPER : MUTE} a="middle">
            {["⏎", "⌘P", "⌘Z"][i]}
          </T>
        </g>
      ))}
    </>
  ),

  "date-picker": () => (
    <>
      <R x={46} y={2} w={148} h={96} line={INK} />
      <T x={54} y={15} s={9} b>
        DEC 2026
      </T>
      <T x={186} y={15} s={9} a="end">
        ‹ ›
      </T>
      {"MTWTFSS".split("").map((d, i) => (
        <T key={i} x={60 + i * 20} y={28} s={7} c={MUTE} a="middle">
          {d}
        </T>
      ))}
      {range(4).map((r) =>
        range(7).map((c) => {
          const n = r * 7 + c + 1
          const pick = n === 17
          const today = n === 5
          return (
            <g key={n}>
              <R x={51 + c * 20} y={32 + r * 16} w={18} h={14} fill={pick ? ACC : "none"} line={today ? INK : undefined} thin />
              <T x={60 + c * 20} y={42 + r * 16} s={7} c={pick ? PAPER : INK} a="middle">
                {n}
              </T>
            </g>
          )
        }),
      )}
    </>
  ),

  pagination: () => (
    <>
      <R x={11} y={38} w={218} h={24} line={INK} />
      {["‹", "1", "…", "6", "7", "8", "…", "20", "›"].map((label, i) => (
        <g key={i}>
          {i > 0 && <L x1={11 + i * 24.2} y1={38} x2={11 + i * 24.2} y2={62} w={1} />}
          {label === "7" && <R x={11 + i * 24.2} y={38} w={24.2} h={24} fill={INK} />}
          <T x={23 + i * 24.2} y={54} s={10} a="middle" c={label === "7" ? PAPER : label === "…" ? MUTE : INK} b={label === "7"}>
            {label}
          </T>
        </g>
      ))}
    </>
  ),

  /* ---------- Overlays ---------- */

  dialog: () => (
    <>
      <DimPage />
      <P x={50} y={12} w={140} h={74} />
      <D x={60} y={32} s={15}>
        RENAME RUN
      </D>
      <L x1={60} y1={50} x2={180} y2={50} />
      <T x={60} y={46} s={9}>
        eval-nightly
      </T>
      <R x={92} y={60} w={42} h={16} line={INK} thin />
      <T x={113} y={71} s={7} a="middle">
        CANCEL
      </T>
      <R x={138} y={60} w={42} h={16} fill={ACC} />
      <T x={159} y={71} s={7} c={PAPER} a="middle" b>
        SAVE
      </T>
    </>
  ),

  "alert-dialog": () => (
    <>
      <DimPage />
      <P x={44} y={10} w={152} h={78} />
      <R x={54} y={20} w={16} h={16} fill={BAD} />
      <D x={62} y={33} s={13} c={PAPER} a="middle">
        !
      </D>
      <D x={76} y={34} s={16}>
        DELETE RUN?
      </D>
      <Lines x={54} y={44} widths={[130, 96]} gap={7} />
      <R x={88} y={64} w={46} h={16} line={INK} thin />
      <T x={111} y={75} s={7} a="middle">
        CANCEL
      </T>
      <R x={140} y={64} w={46} h={16} fill={BAD} />
      <T x={163} y={75} s={7} c={PAPER} a="middle" b>
        DELETE
      </T>
    </>
  ),

  sheet: () => (
    <>
      <Lines x={8} y={8} widths={[90, 110, 70, 104, 86, 110, 60, 96, 80]} gap={10} />
      <R x={0} y={0} w={240} h={100} fill={tint(INK, 28)} />
      <R x={126} y={0} w={6} h={100} fill={INK} />
      <R x={132} y={0} w={108} h={100} fill={PAPER} />
      <L x1={132} y1={0} x2={132} y2={100} />
      <R x={137} y={38} w={3} h={24} fill={MID} />
      <D x={148} y={24} s={15}>
        RUN #482
      </D>
      {range(4).map((i) => (
        <g key={i}>
          <R x={148} y={38 + i * 14} w={30} h={3} fill={MID} />
          <R x={196} y={38 + i * 14} w={36} h={3} fill={INK} />
          <L x1={148} y1={45 + i * 14} x2={232} y2={45 + i * 14} c={SOFT} w={1} />
        </g>
      ))}
    </>
  ),

  popover: () => (
    <>
      <R x={24} y={70} w={80} h={24} fill={INK} />
      <T x={64} y={86} s={9} c={PAPER} a="middle" b>
        OPTIONS
      </T>
      <P x={40} y={6} w={170} h={52} d={4} />
      <Poly pts="56,57 70,57 63,65" fill={PAPER} line={INK} />
      <L x1={57} y1={57} x2={69} y2={57} c={PAPER} w={3} />
      <T x={50} y={22} s={8} c={MUTE}>
        TEMPERATURE
      </T>
      <L x1={50} y1={36} x2={196} y2={36} c={SOFT} w={4} />
      <L x1={50} y1={36} x2={130} y2={36} c={ACC} w={4} />
      <R x={126} y={30} w={9} h={12} fill={PAPER} line={INK} />
      <T x={200} y={22} s={8} a="end">
        0.7
      </T>
    </>
  ),

  tooltip: () => (
    <>
      <R x={66} y={10} w={108} h={26} fill={INK} />
      <Poly pts="114,36 126,36 120,43" fill={INK} />
      <T x={120} y={27} s={9} c={PAPER} a="middle">
        Copy install line
      </T>
      <R x={104} y={50} w={32} h={30} line={INK} />
      <R x={112} y={58} w={12} h={14} line={INK} thin />
      <R x={116} y={62} w={12} h={14} fill={PAPER} line={INK} thin />
      <Cursor x={130} y={72} />
    </>
  ),

  toast: () => (
    <>
      <Lines x={8} y={8} widths={[100, 160, 130, 150]} gap={10} />
      <R x={102} y={44} w={130} h={40} line={SOFT} thin />
      <P x={92} y={54} w={136} h={40} d={4} />
      <R x={102} y={64} w={9} h={9} fill={OK} />
      <T x={118} y={72} s={11} b>
        Run saved
      </T>
      <T x={118} y={86} s={8} c={MUTE}>
        #482 · 4.1s
      </T>
      <T x={220} y={72} s={11} a="end">
        ×
      </T>
    </>
  ),

  "context-menu": () => (
    <>
      <Lines x={8} y={8} widths={[110, 180, 140, 160, 90, 170]} gap={13} />
      <Cursor x={56} y={14} />
      <P x={66} y={24} w={128} h={70} d={4} />
      {[
        ["Copy", "⌘C"],
        ["Paste", "⌘V"],
        ["Inspect", "⌥I"],
      ].map(([label, key], i) => {
        const y = 28 + i * 20 + (i === 2 ? 6 : 0)
        return (
          <g key={label}>
            {i === 1 && <R x={67} y={y} w={126} h={18} fill={INK} />}
            <T x={76} y={y + 13} s={10} c={i === 1 ? PAPER : INK}>
              {label}
            </T>
            <T x={186} y={y + 13} s={8} c={i === 1 ? PAPER : MUTE} a="end">
              {key}
            </T>
          </g>
        )
      })}
      <L x1={67} y1={70} x2={193} y2={70} c={SOFT} w={1} />
    </>
  ),

  /* ---------- Feedback ---------- */

  "status-pill": () => (
    <>
      {([
        [ACC, "RUNNING"],
        [OK, "PASSED"],
        [WARN, "SLOW"],
        [BAD, "FAILED"],
      ] as const).map(([tone, label], i) => {
        const x = i % 2 ? 128 : 24
        const y = i < 2 ? 22 : 56
        return (
          <g key={label}>
            <R x={x} y={y} w={88} h={22} fill={tint(tone, 12)} line={tone} thin />
            <R x={x + 8} y={y + 7} w={8} h={8} fill={tone} />
            <T x={x + 22} y={y + 15} s={9} b>
              {label}
            </T>
          </g>
        )
      })}
    </>
  ),

  tag: () => (
    <>
      {[
        [24, 26, "GSAP"],
        [82, 26, "CSS"],
        [130, 26, "R3F"],
        [24, 58, "WEBGL"],
        [92, 58, "MOTION"],
      ].map(([x, y, label]) => (
        <g key={label}>
          <R x={x as number} y={y as number} w={(label as string).length * 7 + 14} h={20} line={label === "R3F" ? ACC : INK} />
          <T x={(x as number) + 7} y={(y as number) + 14} s={10} c={label === "R3F" ? ACC : INK}>
            {label}
          </T>
        </g>
      ))}
    </>
  ),

  chip: () => (
    <>
      {[
        [24, "spec.pdf"],
        [56, "trace.json"],
      ].map(([y, name], i) => (
        <g key={name}>
          <R x={20} y={y as number} w={130} h={24} fill={i === 0 ? RAISE : "none"} line={INK} />
          <Path d={`M28 ${(y as number) + 6} H35 L39 ${(y as number) + 10} V${(y as number) + 18} H28 Z`} c={MID} w={1.5} />
          <T x={46} y={(y as number) + 16} s={10}>
            {name}
          </T>
          <L x1={126} y1={y as number} x2={126} y2={(y as number) + 24} w={1} />
          <Path d={`M134 ${(y as number) + 8} L142 ${(y as number) + 16} M142 ${(y as number) + 8} L134 ${(y as number) + 16}`} c={INK} />
        </g>
      ))}
      <R x={160} y={24} w={60} h={24} line={MID} thin dash />
      <T x={190} y={40} s={10} c={MUTE} a="middle">
        + ADD
      </T>
    </>
  ),

  kbd: () => (
    <>
      {[
        [44, "⌘"],
        [140, "K"],
      ].map(([x, k]) => (
        <g key={k}>
          <R x={x as number} y={28} w={50} h={44} fill={RAISE} line={INK} />
          <R x={x as number} y={66} w={50} h={6} fill={INK} />
          <T x={(x as number) + 25} y={56} s={20} a="middle" b>
            {k}
          </T>
        </g>
      ))}
      <T x={117} y={56} s={16} c={MUTE} a="middle">
        +
      </T>
    </>
  ),

  progress: () => (
    <>
      <T x={20} y={24} s={9}>
        UPLOADING
      </T>
      <T x={220} y={24} s={9} a="end" b>
        64%
      </T>
      <R x={20} y={30} w={200} h={8} line={INK} thin />
      <R x={20} y={30} w={128} h={8} fill={ACC} />
      <T x={20} y={62} s={9} c={MUTE}>
        INDEXING…
      </T>
      <R x={20} y={68} w={200} h={8} fill={WASH} />
      <R x={92} y={68} w={56} h={8} fill={INK} />
    </>
  ),

  skeleton: () => (
    <>
      <R x={20} y={14} w={30} h={30} fill={WASH} />
      <R x={60} y={18} w={120} h={8} fill={WASH} />
      <R x={60} y={32} w={80} h={8} fill={WASH} />
      <R x={20} y={56} w={200} h={8} fill={WASH} />
      <R x={20} y={70} w={170} h={8} fill={WASH} />
      <R x={20} y={84} w={110} h={8} fill={WASH} />
      <Poly pts="120,10 140,10 110,96 90,96" fill={RAISE} />
    </>
  ),

  spinner: () => (
    <>
      {range(8).map((i) => {
        const a = (i / 8) * Math.PI * 2
        return <R key={i} x={120 + Math.cos(a) * 28 - 5} y={50 + Math.sin(a) * 28 - 5} w={10} h={10} fill={i === 7 ? ACC : tint(INK, 12 + i * 10)} />
      })}
    </>
  ),

  alert: () => (
    <>
      <R x={12} y={20} w={216} h={60} fill={tint(WARN, 12)} line={INK} />
      <R x={12} y={20} w={8} h={60} fill={WARN} />
      <R x={30} y={30} w={18} h={18} fill={WARN} />
      <D x={39} y={44} s={15} c={PAPER} a="middle">
        !
      </D>
      <T x={58} y={42} s={11} b>
        Rate limit near
      </T>
      <Lines x={58} y={52} widths={[150, 110]} gap={9} c={MID} />
    </>
  ),

  empty: () => (
    <>
      <R x={30} y={4} w={180} h={92} line={MID} dash />
      <Path d="M106 22 V36 H134 V22 M106 28 H114 L116 32 H124 L126 28 H134" c={MID} />
      <D x={120} y={60} s={15} a="middle" c={MUTE}>
        NO RUNS YET
      </D>
      <R x={92} y={68} w={56} h={18} line={ACC} />
      <T x={120} y={80} s={8} c={ACC} a="middle" b>
        + NEW RUN
      </T>
    </>
  ),

  /* ---------- Layout ---------- */

  card: () => (
    <>
      <P x={40} y={4} w={160} h={88} fill={RAISE} />
      <T x={50} y={18} s={8} c={MUTE}>
        USAGE · DEC
      </T>
      <L x1={40} y1={24} x2={200} y2={24} />
      <D x={50} y={50} s={24}>
        $42.10
      </D>
      <R x={50} y={58} w={110} h={4} fill={MID} />
      <L x1={40} y1={72} x2={200} y2={72} c={SOFT} w={1} />
      <T x={190} y={86} s={9} c={ACC} a="end" b>
        VIEW →
      </T>
    </>
  ),

  separator: () => (
    <>
      <Lines x={20} y={12} widths={[200, 150]} gap={9} c={MID} />
      <L x1={20} y1={44} x2={220} y2={44} />
      <R x={104} y={36} w={32} h={16} fill={PAPER} />
      <T x={120} y={48} s={9} a="middle" c={MUTE}>
        OR
      </T>
      {[
        [44, "DOCS"],
        [120, "API"],
        [196, "LOGS"],
      ].map(([x, label]) => (
        <T key={label} x={x as number} y={80} s={10} a="middle">
          {label}
        </T>
      ))}
      <L x1={82} y1={68} x2={82} y2={86} />
      <L x1={158} y1={68} x2={158} y2={86} />
    </>
  ),

  accordion: () => (
    <>
      <L x1={10} y1={2} x2={230} y2={2} />
      {[
        ["BILLING", false],
        ["LIMITS", true],
        ["KEYS", false],
      ].map(([label, open], i) => {
        const y = 2 + i * 20 + (i === 2 ? 32 : 0)
        return (
          <g key={label as string}>
            <T x={14} y={y + 14} s={10} b={open as boolean}>
              {label}
            </T>
            <T x={226} y={y + 14} s={12} a="end" c={open ? ACC : INK}>
              {open ? "−" : "+"}
            </T>
            <L x1={10} y1={y + 20} x2={230} y2={y + 20} c={open ? SOFT : INK} w={open ? 1 : 2} />
          </g>
        )
      })}
      <Lines x={14} y={48} widths={[190, 150, 170]} gap={8} h={3} c={MID} />
      <L x1={10} y1={74} x2={230} y2={74} />
    </>
  ),

  collapsible: () => (
    <>
      <T x={20} y={22} s={10} c={ACC} b>
        ▾
      </T>
      <T x={34} y={22} s={11} b>
        3 files changed
      </T>
      <L x1={20} y1={32} x2={20} y2={88} c={MID} />
      {["src/run.ts", "lib/cost.ts", "app/page.tsx"].map((f, i) => (
        <g key={f}>
          <L x1={20} y1={44 + i * 18} x2={30} y2={44 + i * 18} c={MID} />
          <T x={36} y={48 + i * 18} s={10} c={MUTE}>
            {f}
          </T>
          <T x={220} y={48 + i * 18} s={9} c={OK} a="end">
            {["+12", "+3", "+40"][i]}
          </T>
        </g>
      ))}
    </>
  ),

  "scroll-area": () => (
    <>
      <defs>
        <clipPath id="part-preview-scroll">
          <rect x={40} y={4} width={160} height={92} />
        </clipPath>
      </defs>
      <g clipPath="url(#part-preview-scroll)">
        {range(7).map((i) => (
          <g key={i}>
            <R x={48} y={-2 + i * 16} w={[110, 90, 120, 70, 100, 116, 84][i] ?? 0} h={5} fill={MID} />
            <L x1={40} y1={8 + i * 16} x2={184} y2={8 + i * 16} c={SOFT} w={1} />
          </g>
        ))}
      </g>
      <R x={40} y={4} w={160} h={92} line={INK} />
      <R x={186} y={8} w={8} h={84} fill={WASH} />
      <R x={186} y={30} w={8} h={28} fill={INK} />
    </>
  ),

  breadcrumb: () => (
    <>
      <T x={20} y={56} s={13} c={MUTE}>
        HOME
      </T>
      <T x={70} y={56} s={13} c={ACC}>
        /
      </T>
      <T x={86} y={56} s={13} c={MUTE}>
        RUNS
      </T>
      <T x={136} y={56} s={13} c={ACC}>
        /
      </T>
      <T x={152} y={56} s={13} b>
        #482
      </T>
      <L x1={152} y1={62} x2={188} y2={62} />
    </>
  ),

  avatar: () => (
    <>
      {([
        [40, RAISE, INK, "SP"],
        [74, ACC, PAPER, "AK"],
        [108, WASH, INK, "JL"],
        [142, INK, PAPER, "+3"],
      ] as const).map(([x, bg, fg, initials]) => (
        <g key={initials}>
          <R x={(x as number) - 3} y={27} w={46} h={46} fill={PAPER} />
          <R x={x as number} y={30} w={40} h={40} fill={bg} line={INK} />
          <D x={(x as number) + 20} y={58} s={18} c={fg} a="middle">
            {initials}
          </D>
        </g>
      ))}
      <R x={72} y={62} w={10} h={10} fill={OK} line={PAPER} />
    </>
  ),
}

/** A part with no drawing yet: a plain ruled frame with a few lines. */
function Fallback() {
  return (
    <>
      <P x={40} y={10} w={160} h={78} fill={RAISE} />
      <R x={52} y={22} w={40} h={6} fill={ACC} />
      <Lines x={52} y={40} widths={[130, 104, 118]} gap={11} c={MID} />
    </>
  )
}

/** A small drawing of the part itself. The live demo is one click away on its own page. */
export function PartPreview({ slug }: { slug: string; seed: number }) {
  const draw = DRAW[slug]

  return (
    <div aria-hidden className="h-[104px] overflow-hidden p-3 md:h-[138px] md:px-4 md:py-[18px]">
      <svg viewBox="0 0 240 100" preserveAspectRatio="xMidYMid meet" className="block h-full w-full font-(family-name:--f-mono)">
        {draw ? draw() : <Fallback />}
      </svg>
    </div>
  )
}
