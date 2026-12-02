import { useEffect, useState } from 'react'

const LINES = [
  ['resolving identity', 'kumari.supriya.anand'],
  ['mfa challenge', 'passed'],
  ['policy evaluation', '92 grants · 0 violations'],
  ['loading access graph', ''],
] as const

const MIN_MS = 1700

export default function Loader({ ready }: { ready: boolean }) {
  const [shown, setShown] = useState(0)
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(false)
  const [start] = useState(() => performance.now())

  useEffect(() => {
    document.body.classList.add('locked')
    const ids = LINES.map((_, i) => setTimeout(() => setShown(i + 1), 180 + i * 300))
    return () => ids.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const t = (performance.now() - start) / MIN_MS
      const cap = ready ? 1 : 0.86
      setPct((p) => Math.min(cap, Math.max(p, Math.min(t, cap))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready, start])

  useEffect(() => {
    if (pct >= 1 && !done) {
      const id = setTimeout(() => {
        setDone(true)
        document.body.classList.remove('locked')
      }, 380)
      const id2 = setTimeout(() => setGone(true), 1300)
      return () => {
        clearTimeout(id)
        clearTimeout(id2)
      }
    }
  }, [pct, done])

  if (gone) return null
  const bars = 22
  const filled = Math.round(pct * bars)

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={done ? 'Loaded' : 'Loading portfolio'}
      className={`fixed inset-0 z-[100] grid place-items-center bg-void px-5 transition-[opacity,visibility] duration-700 ${
        done ? 'invisible opacity-0' : 'opacity-100'
      }`}
    >
      <div className="scanlines pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-[34rem] font-mono text-[12px] leading-7 text-fog sm:text-[13px]">
        <div className="mb-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em]">
          <span className="relative inline-block h-2 w-2 rounded-full bg-mint text-mint ping" />
          secure session
          <span className="ml-auto text-fog/60">tls 1.3 · aes-256</span>
        </div>
        <div className="text-bone">
          <span className="text-mint">$</span> ssh supriya@portfolio
        </div>
        {LINES.slice(0, shown).map(([k, v], i) => (
          <div key={k} className="rise flex gap-2 whitespace-nowrap">
            <span className="text-fog/70">›</span>
            <span>{k}</span>
            <span className="min-w-0 flex-1 overflow-hidden text-fog/30">{'.'.repeat(120)}</span>
            {i < 3 ? (
              <span className="text-bone">
                {v} <span className="text-mint">✓</span>
              </span>
            ) : (
              <span className="text-bone">
                <span className="text-mint">{'█'.repeat(Math.round(filled / 3))}</span>
                <span className="text-fog/30">{'░'.repeat(Math.max(0, Math.round(bars / 3) - Math.round(filled / 3)))}</span>{' '}
                {String(Math.round(pct * 100)).padStart(3, ' ')}%
              </span>
            )}
          </div>
        ))}
        <div className="mt-6 h-px w-full overflow-hidden bg-line">
          <div className="h-full bg-mint transition-[width] duration-150" style={{ width: `${pct * 100}%` }} />
        </div>
        <div
          className={`mt-6 font-serif text-4xl tracking-normal transition-all duration-500 sm:text-5xl ${
            pct >= 1 ? 'text-mint opacity-100' : 'opacity-0 translate-y-2'
          }`}
        >
          Access granted.
        </div>
      </div>
    </div>
  )
}
