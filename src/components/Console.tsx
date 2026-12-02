import { useEffect, useRef, useState, type ReactNode } from 'react'
import { queries } from '../lib/data'
import { useInView } from '../lib/hooks'

const KW =
  /\b(SELECT|FROM|LEFT|JOIN|ON|WHERE|OR|AND|IS|NULL|GROUP|BY|ORDER|DESC|COUNT|SUM|CASE|WHEN|THEN|ELSE|END|AS|HAVING|FILTER|DISTINCT|CURRENT_DATE)\b/g

function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = new RegExp(`${KW.source}|('[^']*')|(\\b\\d+\\b)`, 'g')
  let last = 0
  let m: RegExpExecArray | null
  let n = 0
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const cls = m[1] ? 'text-sky' : m[2] ? 'text-amber' : 'text-mint'
    out.push(
      <span key={n++} className={cls}>
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
  }
  out.push(line.slice(last))
  return out
}

export default function Console() {
  const [qi, setQi] = useState(0)
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle')
  const [shown, setShown] = useState(0)
  const [ms, setMs] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, '0px 0px -30% 0px')
  const q = queries[qi]

  const timers = useRef<number[]>([])
  const run = () => {
    timers.current.forEach(clearTimeout)
    setState('running')
    setShown(0)
    timers.current = [
      window.setTimeout(() => {
        setMs(Math.round(28 + Math.random() * 40))
        setState('done')
        q.rows.forEach((_, i) => timers.current.push(window.setTimeout(() => setShown(i + 1), 90 * (i + 1))))
      }, 650),
    ]
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // auto-run once the console scrolls into view, and whenever the query changes
  useEffect(() => {
    if (seen) run()
  }, [seen, qi])

  const numCol = 1
  const max = Math.max(...q.rows.map((r) => Number(r[numCol])))

  return (
    <div ref={box} className="overflow-hidden rounded-2xl border border-white/10 bg-panel">
      <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2 sm:px-4">
        <div className="flex gap-1.5 pl-1" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-alert/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
        </div>
        <div role="tablist" aria-label="Queries" className="no-scrollbar -my-2 flex min-w-0 flex-1 gap-1 overflow-x-auto py-2" data-noswipe>
          {queries.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={i === qi}
              type="button"
              onClick={() => setQi(i)}
              className={`shrink-0 rounded-full px-3 py-2 font-mono text-[11px] tracking-[0.04em] transition-colors ${
                i === qi ? 'bg-white/10 text-bone' : 'text-fog hover:text-bone'
              }`}
            >
              {x.id}.sql
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        <div className="border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-4 pt-4 sm:px-5">
            <div className="mono-kicker">{q.label}</div>
            <button
              type="button"
              onClick={run}
              disabled={state === 'running'}
              className="flex items-center gap-2 rounded-full bg-mint px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-void transition-opacity disabled:opacity-60"
            >
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden="true">
                <path d="M2 1l9 5-9 5z" fill="currentColor" />
              </svg>
              {state === 'running' ? 'Running' : 'Run'}
            </button>
          </div>
          <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-6 text-bone/90 sm:px-5 sm:text-[13px]" data-noswipe>
            {q.sql.split('\n').map((l, i) => (
              <div key={i} className="flex">
                <span className="w-7 shrink-0 select-none text-right text-fog/40">{i + 1}</span>
                <span className="pl-4">{highlight(l)}</span>
              </div>
            ))}
          </pre>
        </div>

        <div className="flex min-h-[18rem] flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between font-mono text-[11px] text-fog">
            <span>Results</span>
            <span aria-live="polite">
              {state === 'running' && <span className="caret">executing</span>}
              {state === 'done' && (
                <span>
                  <span className="text-mint">{q.rows.length} rows</span> · {ms} ms
                </span>
              )}
            </span>
          </div>
          <div className="mt-3 overflow-x-auto" data-noswipe>
            <table className="w-full min-w-[18rem] border-collapse font-mono text-[12.5px]">
              <thead>
                <tr className="text-left text-fog">
                  {q.cols.map((c) => (
                    <th key={c} className="border-b border-white/10 py-2 pr-4 font-normal">
                      {c}
                    </th>
                  ))}
                  <th className="w-[38%] border-b border-white/10 py-2 font-normal" aria-hidden="true" />
                </tr>
              </thead>
              <tbody>
                {q.rows.map((r, i) => (
                  <tr
                    key={`${q.id}-${i}`}
                    className={`transition-all duration-300 ${state === 'done' && i < shown ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {r.map((v, j) => (
                      <td key={j} className={`border-b border-white/5 py-2 pr-4 ${j === 0 ? 'text-bone' : 'tabular-nums text-fog'}`}>
                        {v}
                      </td>
                    ))}
                    <td className="border-b border-white/5 py-2" aria-hidden="true">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky to-mint transition-[width] duration-700 ease-out"
                          style={{ width: state === 'done' && i < shown ? `${(Number(r[numCol]) / max) * 100}%` : '0%' }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div
            className={`mt-auto flex gap-3 rounded-xl border border-amber/30 bg-amber/[0.06] p-4 text-[14px] leading-snug text-bone transition-opacity duration-500 ${
              state === 'done' && shown >= q.rows.length ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="font-mono text-amber">!</span>
            <span>{q.insight}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
