import { useEffect, useRef } from 'react'
import { stages } from '../lib/data'
import { scrollForStage, STAGES } from '../lib/story'
import type { Stats } from '../three/Engine'
import { smoothTo } from '../lib/smooth'

const toStage = (i: number) => smoothTo(scrollForStage(i))

function Stepper({ cur, k, vertical }: { cur: number; k: number; vertical?: boolean }) {
  return (
    <ol className={vertical ? 'flex flex-col gap-1' : 'flex gap-4'} aria-label="Lifecycle stages">
      {stages.map((s, i) => {
        const fill = Math.max(0, Math.min(1, k - i))
        const on = i === cur
        return (
          <li key={s.key} data-step={i} className={vertical ? '' : 'shrink-0'}>
            <button
              type="button"
              onClick={() => toStage(i)}
              aria-current={on ? 'step' : undefined}
              className={`group w-full text-left ${vertical ? 'flex items-center gap-3 py-1' : 'block py-2'}`}
            >
              {vertical ? (
                <>
                  <span className={`font-mono text-[10px] ${on ? 'text-mint' : 'text-fog/60'}`}>0{i + 1}</span>
                  <span className="relative h-px w-8 overflow-hidden bg-white/10">
                    <span className="absolute inset-y-0 left-0 bg-mint" style={{ width: `${fill * 100}%` }} />
                  </span>
                  <span
                    className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      on ? 'text-bone' : 'text-fog/60 group-hover:text-bone'
                    }`}
                  >
                    {s.verb}
                  </span>
                </>
              ) : (
                <>
                  <span className={`flex items-baseline gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] ${on ? 'text-bone' : 'text-fog/60'}`}>
                    <span className={on ? 'text-mint' : ''}>0{i + 1}</span>
                    {s.verb}
                  </span>
                  <span className="relative mt-1.5 block h-[2px] overflow-hidden rounded-full bg-white/10">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-mint" style={{ width: `${fill * 100}%` }} />
                  </span>
                </>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function StepScroller({ cur, k }: { cur: number; k: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    const el = box?.querySelector<HTMLElement>(`[data-step="${cur}"]`)
    if (!box || !el) return
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' })
  }, [cur])
  return (
    <div className="pointer-events-auto mx-auto max-w-xl">
      <div className="mono-kicker mb-2 flex items-center gap-2 text-[10px]">
        Access lifecycle <span className="text-mint">0{cur + 1}</span>
        <span className="text-fog/50">/ 0{STAGES}</span>
      </div>
      <div
        ref={ref}
        className="no-scrollbar -mx-4 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-16px),transparent)]"
        data-noswipe
        data-lenis-prevent
      >
        <Stepper cur={cur} k={k} />
      </div>
    </div>
  )
}

function Hud({ stats, compact }: { stats: Stats; compact?: boolean }) {
  const items = [
    { l: 'Grants', v: stats.grants, c: 'bg-sky' },
    { l: 'Verified', v: stats.verified, c: 'bg-mint' },
    { l: 'At risk', v: stats.risk, c: 'bg-alert' },
    { l: 'Revoked', v: stats.revoked, c: 'bg-[#6b4a4d]' },
  ]
  return (
    <dl className={`grid grid-cols-4 ${compact ? 'gap-2' : 'gap-5'}`}>
      {items.map((it) => (
        <div key={it.l}>
          <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-fog sm:text-[10px]">
            <span className={`h-1.5 w-1.5 rounded-full ${it.c}`} />
            {it.l}
          </dt>
          <dd className={`font-mono tabular-nums text-bone ${compact ? 'text-base' : 'text-2xl'}`}>{String(it.v).padStart(2, '0')}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Lifecycle({ k, stats }: { k: number; stats: Stats }) {
  const cur = Math.max(0, Math.min(STAGES - 1, Math.floor(k)))
  const s = stages[cur]
  const visible = k > -0.35 && k < 6.25
  const fade = visible ? 'opacity-100' : 'opacity-0'

  const nav = (
    <div className="pointer-events-auto flex items-center gap-2">
      <button
        type="button"
        onClick={() => (cur === 0 ? smoothTo(0) : toStage(cur - 1))}
        className="h-10 rounded-full border border-white/15 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-fog transition-colors hover:border-mint hover:text-mint"
      >
        ← Prev
      </button>
      <button
        type="button"
        onClick={() =>
          cur === STAGES - 1
            ? smoothTo(document.getElementById('about') ?? 0)
            : toStage(cur + 1)
        }
        className="h-10 rounded-full bg-bone px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-void transition-colors hover:bg-mint"
      >
        {cur === STAGES - 1 ? 'Continue ↓' : 'Next →'}
      </button>
    </div>
  )

  return (
    <section id="lifecycle" aria-label="The access lifecycle" className="pointer-events-none relative" style={{ height: `${STAGES * 85 + 100}vh` }}>
      <div className={`stage-h sticky top-0 overflow-hidden transition-opacity duration-500 ${fade}`}>
        {/* ---------- wide / landscape ---------- */}
        <div className="absolute left-[5vw] top-1/2 hidden w-[min(33rem,40vw)] -translate-y-1/2 land:block">
          <div className="mono-kicker mb-5 flex items-center gap-3 short:mb-2">
            Access lifecycle <span className="text-mint">0{cur + 1}</span>
            <span className="text-fog/50">/ 0{STAGES}</span>
          </div>
          <div className="pointer-events-auto short:hidden">
            <Stepper cur={cur} k={k} vertical />
          </div>
          <div key={s.key} className="rise mt-8 short:mt-2">
            <h2 className="font-serif text-[clamp(2.2rem,3.9vw,4rem)] leading-[0.98] short:text-[clamp(1.6rem,3.4vw,2.4rem)]">{s.title}</h2>
            <p className="mt-5 max-w-[30rem] text-[15px] leading-relaxed text-fog lg:text-base short:mt-2 short:text-[13px]">{s.body}</p>
            <div className="mt-5 inline-flex rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-amber short:mt-2">
              {s.tag}
            </div>
          </div>
          <div className="mt-8 short:mt-3">{nav}</div>
        </div>

        <div className="glass absolute right-[3vw] top-24 hidden rounded-2xl px-5 py-4 land:block short:hidden">
          <div className="mono-kicker mb-3 flex items-center gap-2">
            <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-mint text-mint ping" /> Live access graph
          </div>
          <Hud stats={stats} />
        </div>

        {/* ---------- portrait / narrow ---------- */}
        <div className="absolute inset-x-0 top-0 px-4 pt-[calc(env(safe-area-inset-top)+4.25rem)] sm:px-6 land:hidden">
          <StepScroller cur={cur} k={k} />
        </div>
        <div className="absolute inset-x-0 bottom-0 land:hidden">
          {/* see-through panel: the graph fades into it instead of sitting behind a box */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[-5.5rem] bg-gradient-to-t from-void from-55% via-void/80 to-transparent" />
          <div
            data-safe="card"
            className="relative mx-auto max-w-xl px-5 pb-[calc(env(safe-area-inset-bottom)+4.75rem)] sm:px-8"
          >
            <div key={s.key} className="rise">
              <h2 className="font-serif text-[clamp(1.6rem,7.2vw,2.6rem)] leading-[1.02]">{s.title}</h2>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-fog sm:text-[15px]">{s.body}</p>
              <div className="mt-3 inline-flex rounded-full border border-amber/25 bg-amber/[0.06] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber">
                {s.tag}
              </div>
            </div>
            <div className="mt-4 border-t border-white/10 pt-3">
              <Hud stats={stats} compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
