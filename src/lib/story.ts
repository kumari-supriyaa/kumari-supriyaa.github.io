import { scrollTarget, smoothTo } from './smooth'

// Scroll position <-> story position.
// k < 0  : hero (-1 at the very top, 0 when the lifecycle act starts)
// 0..6   : the six lifecycle stages
// > 6    : past the act, into the sections

export const STAGES = 6

export function els() {
  return {
    act: document.getElementById('lifecycle'),
  }
}

export function storyK(): number {
  const { act } = els()
  if (!act) return -1
  const y = window.scrollY
  const vh = window.innerHeight
  const top = act.offsetTop
  const len = Math.max(1, act.offsetHeight - vh)
  if (y < top) return -1 + y / Math.max(1, top)
  if (y <= top + len) return ((y - top) / len) * STAGES
  return STAGES + (y - top - len) / vh
}

/** Scroll offset that shows stage i (slightly past its start so text has settled). */
export function scrollForStage(i: number): number {
  const { act } = els()
  if (!act) return 0
  const vh = window.innerHeight
  const len = Math.max(1, act.offsetHeight - vh)
  return act.offsetTop + ((i + 0.4) / STAGES) * len
}

export type Stop = { label: string; y: number }

export function stops(stageNames: readonly string[], sections: { id: string; label: string }[]): Stop[] {
  const out: Stop[] = [{ label: 'Intro', y: 0 }]
  stageNames.forEach((n, i) => out.push({ label: n, y: Math.round(scrollForStage(i)) }))
  for (const s of sections) {
    const el = document.getElementById(s.id)
    if (el) out.push({ label: s.label, y: Math.round(el.getBoundingClientRect().top + window.scrollY) })
  }
  const max = document.documentElement.scrollHeight - window.innerHeight
  return out.map((s) => ({ ...s, y: Math.min(s.y, max) }))
}

export function currentStop(list: Stop[], y0 = window.scrollY): number {
  const y = y0 + 12
  let idx = 0
  list.forEach((s, i) => {
    if (s.y <= y) idx = i
  })
  // at the very bottom the last stop is current even if it can't reach the top
  if (window.innerHeight + y0 >= document.documentElement.scrollHeight - 4) idx = list.length - 1
  return idx
}

export function go(dir: 1 | -1, list: Stop[]) {
  const i = currentStop(list, scrollTarget())
  const j = Math.max(0, Math.min(list.length - 1, i + dir))
  if (j === i) return
  smoothTo(list[j].y)
}
