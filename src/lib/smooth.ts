import Lenis from 'lenis'

// One smooth-scroll instance for the whole page.
// Wheel / trackpad scrolling is eased; touch keeps the device's own native momentum.
let lenis: Lenis | null = null

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initSmooth() {
  if (lenis || reduced()) return
  lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.95,
    gestureOrientation: 'vertical',
    anchors: { offset: 0, duration: 1.4 },
    autoRaf: true,
    allowNestedScroll: true,
    prevent: (node) => !!node.closest?.('[data-lenis-prevent]'),
  })

  // pause while a menu / loader locks the page
  const sync = () => (document.body.classList.contains('locked') ? lenis?.stop() : lenis?.start())
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] })
  sync()

  // a finger on the screen always wins over an in-progress glide (menu link, next button…)
  const interrupt = () => {
    if (lenis?.isScrolling && !lenis.isStopped) {
      lenis.stop()
      lenis.start()
    }
  }
  window.addEventListener('touchstart', interrupt, { passive: true })
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) interrupt()
  })

  // keep Lenis' cached limits right when the page height changes (fonts, images, resize)
  new ResizeObserver(() => lenis?.resize()).observe(document.body)
}

/** Where the page is heading (mid-animation) — so repeated next/prev presses chain correctly. */
export const scrollTarget = () => (lenis?.isScrolling === 'smooth' ? lenis.targetScroll : window.scrollY)

/** True while a programmatic glide or eased wheel scroll is still moving. */
export const isGliding = () => lenis?.isScrolling === 'smooth'

/** Increments on every programmatic glide, so gesture logic can tell its own moves apart. */
let glides = 0
export const glideCount = () => glides

const ease = (t: number) => 1 - Math.pow(1 - t, 4)

/** Smoothly scroll to a y offset (or element). Falls back to native scrolling. */
export function smoothTo(target: number | HTMLElement, opts: { offset?: number; duration?: number } = {}) {
  glides++
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0)
  if (lenis) {
    const dist = Math.abs(top - window.scrollY)
    const duration = opts.duration ?? Math.min(1.6, Math.max(0.8, 0.6 + dist / 6000))
    lenis.scrollTo(top, { duration, easing: ease, force: true })
  } else {
    window.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' })
  }
}
