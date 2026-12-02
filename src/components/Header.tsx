import { useEffect, useState } from 'react'
import { nav, person } from '../lib/data'
import { smoothTo } from '../lib/smooth'

const links = nav.filter((n) => n.id !== 'top' && n.id !== 'lifecycle')

export default function Header({ k }: { k: number }) {
  const [open, setOpen] = useState(false)
  const solid = k > 6.4

  useEffect(() => {
    if (!open) return
    document.body.classList.add('locked')
    const kd = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', kd)
    return () => {
      document.body.classList.remove('locked')
      window.removeEventListener('keydown', kd)
    }
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
          solid ? 'glass border-x-0 border-t-0' : 'border-b border-transparent'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <a href="#top" className="group flex items-center gap-3" aria-label="Back to top">
            <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
              <circle cx="16" cy="16" r="10" fill="none" stroke="#6ff2c1" strokeOpacity=".5" strokeWidth="1.4" />
              <circle cx="16" cy="16" r="4" fill="#6ff2c1" />
              <circle cx="16" cy="3.5" r="2" fill="#7aa2ff" />
              <circle cx="27" cy="21" r="2" fill="#7aa2ff" />
              <circle cx="6" cy="24" r="2" fill="#7aa2ff" />
            </svg>
            <span className="leading-tight">
              <span className="block text-[15px] font-medium tracking-tight">{person.short}</span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-fog">Security Analyst</span>
            </span>
          </a>

          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Sections">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className="rounded-full px-3 py-2 text-[13px] text-fog transition-colors hover:bg-white/5 hover:text-bone"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <a
            href={person.cv}
            download
            className="ml-auto hidden items-center gap-2 rounded-full border border-mint/40 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mint transition-colors hover:bg-mint hover:text-void sm:inline-flex lg:ml-2"
          >
            CV <span aria-hidden="true">↓</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/10 sm:ml-0 lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <span className="relative block h-3 w-5">
              <span className="absolute inset-x-0 top-0 h-px bg-bone" />
              <span className="absolute inset-x-0 bottom-0 h-px bg-bone" />
            </span>
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-50 flex flex-col bg-void/95 backdrop-blur-xl transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <span className="mono-kicker">Navigate</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-xl"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>
        <nav className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto px-6" aria-label="Sections" data-lenis-prevent>
          {nav.map((l, i) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={(e) => {
                e.preventDefault()
                setOpen(false)
                const el = document.getElementById(l.id)
                requestAnimationFrame(() => smoothTo(el ?? 0))
              }}
              className="group flex items-baseline gap-4 border-b border-white/5 py-3 font-serif text-[clamp(2rem,9vw,3.5rem)] leading-none"
            >
              <span className="font-mono text-[11px] text-fog">{String(i).padStart(2, '0')}</span>
              <span className="group-hover:text-mint">{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="flex flex-wrap gap-3 px-6 pb-8 pt-4">
          <a href={person.cv} download className="rounded-full bg-mint px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-void">
            Download CV
          </a>
          <a href={person.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            LinkedIn ↗
          </a>
        </div>
      </div>
    </>
  )
}
