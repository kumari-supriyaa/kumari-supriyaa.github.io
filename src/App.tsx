import { useEffect, useRef, useState } from 'react'
import { Engine, type Stats } from './three/Engine'
import { useSlideNav, useStageSnap, useStoryK } from './lib/hooks'
import Loader from './components/Loader'
import Header from './components/Header'
import Hero from './components/Hero'
import Lifecycle from './components/Lifecycle'
import ToolLayer from './components/ToolLayer'
import Controls from './components/Controls'
import Sections from './components/Sections'

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const [ready, setReady] = useState(false)
  const [gl, setGl] = useState(true)
  const [stats, setStats] = useState<Stats>({ grants: 92, verified: 0, risk: 0, revoked: 0 })
  const [zoom, setZoom] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const k = useStoryK()
  useSlideNav()
  useStageSnap()

  useEffect(() => {
    if (!canvas.current) return
    let e: Engine | null = null
    try {
      e = new Engine(canvas.current, {
        onStats: setStats,
        onZoom: setZoom,
        onReady: () => setReady(true),
      })
      engine.current = e
    } catch (err) {
      console.warn('WebGL unavailable, using static background', err)
      setGl(false)
      setReady(true)
    }
    return () => {
      e?.dispose()
      engine.current = null
    }
  }, [])

  // pause rendering once the sections fully cover the canvas
  useEffect(() => {
    engine.current?.setActive(k < 7.05)
  }, [k])

  useEffect(() => {
    engine.current?.select(selected)
  }, [selected])

  // leaving the graph closes the tool card
  useEffect(() => {
    if (k > 5 && selected !== null) setSelected(null)
  }, [k, selected])

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', kd)
    return () => window.removeEventListener('keydown', kd)
  }, [])

  return (
    <>
      <canvas id="gl" ref={canvas} aria-hidden="true" className={gl ? '' : 'hidden'} />
      {!gl && (
        <div
          className="fixed inset-0"
          style={{ background: 'radial-gradient(60% 60% at 65% 45%, #12304a 0%, #06080d 70%)' }}
          aria-hidden="true"
        />
      )}
      <div className="vignette pointer-events-none fixed inset-0" aria-hidden="true" />
      <div className="scanlines pointer-events-none fixed inset-0 opacity-70" aria-hidden="true" />

      {gl && <ToolLayer engine={engine} selected={selected} onSelect={setSelected} active={k < 5} />}

      <Header k={k} />

      <main className="pointer-events-none relative z-[2]">
        <Hero ready={ready} />
        <Lifecycle k={k} stats={stats} />
        <Sections />
      </main>

      <Controls k={k} gl={gl} zoom={zoom} engine={engine} />
      <Loader ready={ready} />
    </>
  )
}
