import { useEffect, useState } from 'react'
import { go, scrollForStage, STAGES, stops, storyK, type Stop } from './story'
import { glideCount, isGliding, smoothTo } from './smooth'
import { nav, stages } from './data'

/** Story position, updated once per animation frame while scrolling. */
export function useStoryK() {
  const [k, setK] = useState(-1)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setK(storyK()))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return k
}

export function allStops(): Stop[] {
  return stops(
    stages.map((s) => s.verb),
    nav.filter((n) => n.id !== 'top' && n.id !== 'lifecycle').map((n) => ({ id: n.id, label: n.label })),
  )
}

export function step(dir: 1 | -1) {
  go(dir, allStops())
}

const blocked = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  return !!el?.closest?.('[data-noswipe], input, textarea, select, [contenteditable="true"]')
}

/**
 * "Slide" navigation, alongside normal scrolling:
 *  - touch: horizontal swipe anywhere  -> next / previous stop
 *  - trackpad: two-finger horizontal swipe -> next / previous stop
 *  - keyboard: ← → (and J / K)
 */
export function useSlideNav() {
  useEffect(() => {
    let sx = 0
    let sy = 0
    let st = 0
    let track = false
    const ts = (e: TouchEvent) => {
      if (e.touches.length !== 1 || document.body.classList.contains('locked') || blocked(e.target)) {
        track = false
        return
      }
      const t = e.touches[0]
      // leave the screen edges to the browser's own back/forward gesture
      if (t.clientX < 22 || t.clientX > window.innerWidth - 22) {
        track = false
        return
      }
      sx = t.clientX
      sy = t.clientY
      st = performance.now()
      track = true
    }
    const te = (e: TouchEvent) => {
      if (!track) return
      track = false
      if (document.body.dataset.pinching) return
      const t = e.changedTouches[0]
      const dx = t.clientX - sx
      const dy = t.clientY - sy
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4 && performance.now() - st < 900) step(dx < 0 ? 1 : -1)
    }

    let acc = 0
    let lockUntil = 0
    let idle = 0
    const wh = (e: WheelEvent) => {
      if (e.ctrlKey || blocked(e.target) || document.body.classList.contains('locked')) return
      const now = performance.now()
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return
      clearTimeout(idle)
      idle = window.setTimeout(() => (acc = 0), 180)
      if (now < lockUntil) {
        lockUntil = now + 260 // inertia still flowing: keep waiting
        return
      }
      acc += e.deltaX
      if (Math.abs(acc) > 70) {
        step(acc > 0 ? 1 : -1)
        acc = 0
        lockUntil = now + 700
      }
    }

    const kd = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || blocked(e.target) || document.body.classList.contains('locked')) return
      if (e.key === 'ArrowRight' || e.key === 'j') {
        e.preventDefault()
        step(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'k') {
        e.preventDefault()
        step(-1)
      }
    }

    window.addEventListener('touchstart', ts, { passive: true })
    window.addEventListener('touchend', te, { passive: true })
    window.addEventListener('wheel', wh, { passive: true })
    window.addEventListener('keydown', kd)
    return () => {
      window.removeEventListener('touchstart', ts)
      window.removeEventListener('touchend', te)
      window.removeEventListener('wheel', wh)
      window.removeEventListener('keydown', kd)
    }
  }, [])
}

export function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

export function useInView<T extends HTMLElement>(ref: React.RefObject<T>, margin = '0px 0px -15% 0px') {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, seen, margin])
  return seen
}

/**
 * Inside the six-stage act, settle on the nearest stage once scrolling comes to rest,
 * so each view lands cleanly instead of stopping half-way between two.
 */
export function useStageSnap() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let idle = 0
    let touching = false
    let kStart: number | null = null // where this gesture began
    let g0 = 0
    const begin = () => {
      kStart = storyK()
      g0 = glideCount()
    }
    const check = () => {
      if (touching || isGliding() || document.body.classList.contains('locked')) return
      const k = storyK()
      // after a button / swipe / key glide, just settle on the nearest stage
      const from = kStart !== null && glideCount() === g0 ? kStart : k
      kStart = null
      if (k < 0.15 || k > STAGES - 0.35) return // let people leave the act freely at both ends
      const base = Math.max(0, Math.min(STAGES - 1, Math.round(from - 0.4)))
      const moved = k - from
      // a deliberate move (≈12% of a stage) goes to the next stage that way; a nudge settles back
      let i = Math.round(k - 0.4)
      if (Math.abs(moved) > 0.12) i = base + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved)))
      i = Math.max(0, Math.min(STAGES - 1, i))
      const y = scrollForStage(i)
      const d = Math.abs(y - window.scrollY)
      if (d > 6 && d < window.innerHeight * 1.2) smoothTo(y, { duration: 0.6 })
    }
    const arm = () => {
      if (kStart === null && !isGliding()) begin()
      clearTimeout(idle)
      idle = window.setTimeout(check, 170)
    }
    const ts = () => {
      touching = true
      clearTimeout(idle)
      if (kStart === null) begin()
    }
    const te = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        touching = false
        arm()
      }
    }
    window.addEventListener('scroll', arm, { passive: true })
    window.addEventListener('touchstart', ts, { passive: true })
    window.addEventListener('touchend', te, { passive: true })
    window.addEventListener('touchcancel', te, { passive: true })
    return () => {
      clearTimeout(idle)
      window.removeEventListener('scroll', arm)
      window.removeEventListener('touchstart', ts)
      window.removeEventListener('touchend', te)
      window.removeEventListener('touchcancel', te)
    }
  }, [])
}
