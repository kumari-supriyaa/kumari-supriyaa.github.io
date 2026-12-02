import { useEffect, useState, type MutableRefObject } from 'react'
import { ZOOM_MAX, ZOOM_MIN, type Engine } from '../three/Engine'
import { allStops, step } from '../lib/hooks'
import { currentStop, type Stop } from '../lib/story'

type Props = { k: number; gl: boolean; zoom: number; engine: MutableRefObject<Engine | null> }

const btn =
  'flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-bone transition-colors hover:bg-white/10 hover:text-mint disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone'

export default function Controls({ k, gl, zoom, engine }: Props) {
  const [list, setList] = useState<Stop[]>([])
  const [idx, setIdx] = useState(0)
  const [hint, setHint] = useState(true)

  // stops depend on layout; refresh on resize and once fonts settle
  useEffect(() => {
    const upd = () => setList(allStops())
    upd()
    const id = setTimeout(upd, 1500)
    window.addEventListener('resize', upd)
    return () => {
      clearTimeout(id)
      window.removeEventListener('resize', upd)
    }
  }, [])
  useEffect(() => {
    if (list.length) setIdx(currentStop(list))
    if (k > -0.85) setHint(false)
  }, [k, list])

  const showZoom = gl && k < 5.95
  const at = list[idx]
  const next = list[idx + 1]

  return (
    <>
      {/* zoom dock: right edge, vertically centred */}
      <div
        className={`fixed right-3 top-[calc(env(safe-area-inset-top)+5.5rem)] z-30 transition-all duration-300 sm:right-5 land:top-1/2 land:-translate-y-1/2 ${
          showZoom ? 'visible opacity-100' : 'invisible translate-x-4 opacity-0'
        }`}
      >
        <div className="glass flex flex-col items-center rounded-full p-1" role="group" aria-label="Zoom the access graph">
          <button type="button" className={btn} onClick={() => engine.current?.zoomBy(1.25)} disabled={zoom >= ZOOM_MAX - 0.01} aria-label="Zoom in">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => engine.current?.resetView()}
            className="h-6 w-10 font-mono text-[10px] tabular-nums text-fog hover:text-mint sm:h-8 sm:w-11"
            aria-label={`Zoom ${Math.round(zoom * 100)} percent. Reset view`}
            title="Reset view"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" className={btn} onClick={() => engine.current?.zoomBy(0.8)} disabled={zoom <= ZOOM_MIN + 0.01} aria-label="Zoom out">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 10h12" />
            </svg>
          </button>
        </div>
      </div>

      {/* step navigation: works alongside scroll, swipe and ← → */}
      <nav
        aria-label="Step through the portfolio"
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] left-1/2 z-30 -translate-x-1/2 land:left-auto land:right-6 land:translate-x-0 land:bottom-6"
      >
        <div className="glass flex items-center gap-1 rounded-full p-1">
          <button type="button" className={btn} onClick={() => step(-1)} disabled={idx === 0} aria-label="Previous">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M12 4 6 10l6 6" />
            </svg>
          </button>
          <div className="min-w-[8.5rem] px-1 text-center leading-tight" aria-live="polite">
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog">
              {String(idx + 1).padStart(2, '0')} / {String(list.length || 1).padStart(2, '0')}
            </div>
            <div className="truncate text-[13px] text-bone">{at?.label ?? 'Intro'}</div>
          </div>
          <button
            type="button"
            className={btn}
            onClick={() => step(1)}
            disabled={list.length > 0 && idx >= list.length - 1}
            aria-label={next ? `Next: ${next.label}` : 'Next'}
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m8 4 6 6-6 6" />
            </svg>
          </button>
        </div>
      </nav>

      {/* first-visit hint, phrased per input type */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.6rem)] z-20 flex justify-center transition-opacity duration-500 short:hidden land:bottom-8 land:left-[5vw] land:justify-start ${
          hint ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-fog">
          <span className="flex h-7 w-4 justify-center rounded-full border border-fog/50 pt-1.5">
            <span className="h-1.5 w-px animate-bounce bg-mint" />
          </span>
          <span className="[@media(hover:none)]:hidden">Scroll · or ← → · drag to orbit · ctrl + scroll to zoom</span>
          <span className="hidden [@media(hover:none)]:inline">Scroll ↓ or swipe ← → · pinch to zoom</span>
        </div>
      </div>
    </>
  )
}
