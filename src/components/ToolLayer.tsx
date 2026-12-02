import { useEffect, useRef, type MutableRefObject } from 'react'
import { tools } from '../lib/data'
import type { Engine } from '../three/Engine'

type Props = {
  engine: MutableRefObject<Engine | null>
  selected: number | null
  onSelect: (i: number | null) => void
  k: number
}

/** HTML labels pinned to the inner shell of the graph (positions written by the engine each frame). */
export default function ToolLayer({ engine, selected, onSelect, k }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const id = setInterval(() => {
      if (!engine.current) return
      engine.current.setLabels(refs.current.filter(Boolean) as HTMLElement[])
      clearInterval(id)
    }, 50)
    return () => clearInterval(id)
  }, [engine])

  const t = selected !== null ? tools[selected] : null
  const showCard = t && k < 5

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-label="Tools on the access graph">
        {tools.map((tool, i) => (
          <button
            key={tool.id}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            onClick={() => onSelect(selected === i ? null : i)}
            className="label-node group opacity-0"
            aria-pressed={selected === i}
            aria-label={`${tool.name}: inspect`}
          >
            <span
              className={`block whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:text-[11px] ${
                selected === i
                  ? 'bg-amber text-void'
                  : 'bg-void/55 text-bone/90 group-hover:bg-white/10 group-hover:text-mint'
              }`}
              style={{ transform: 'translate(8px, -50%)' }}
            >
              {tool.name}
            </span>
          </button>
        ))}
      </div>

      <div
        className={`fixed z-30 transition-all duration-300 inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] mx-auto max-w-xl sm:inset-x-6 land:bottom-24 land:left-auto land:right-20 land:mx-0 land:w-[22rem] short:bottom-20 ${
          showCard ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0'
        }`}
        role="dialog"
        aria-label={t ? `${t.name} details` : undefined}
      >
        {t && (
          <div className="rounded-2xl border border-amber/25 bg-panel/95 p-5 shadow-2xl shadow-black/60 backdrop-blur-md short:p-4">
            <div className="flex items-start gap-3">
              <div>
                <div className="mono-kicker text-amber">{t.kind}</div>
                <div className="mt-1 font-serif text-3xl leading-none">{t.name}</div>
              </div>
              <button
                type="button"
                onClick={() => onSelect(null)}
                className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-lg text-fog hover:text-bone"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-fog short:mt-2 short:text-[13px]">{t.note}</p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelect(((selected ?? 0) + tools.length - 1) % tools.length)}
                className="h-9 rounded-full border border-white/10 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-fog hover:text-bone"
              >
                ← Prev tool
              </button>
              <button
                type="button"
                onClick={() => onSelect(((selected ?? 0) + 1) % tools.length)}
                className="h-9 rounded-full border border-white/10 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-fog hover:text-bone"
              >
                Next tool →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
