import { person } from '../lib/data'

export default function Hero({ ready }: { ready: boolean }) {
  const d = (ms: number) => ({ animationDelay: `${ms}ms` })
  return (
    <section
      id="top"
      className="pointer-events-none relative flex h-[100svh] min-h-[520px] flex-col justify-end px-5 pb-28 sm:px-8 land:justify-center land:px-[5vw] land:pb-0 short:min-h-[340px] short:justify-end short:pb-6 short:pt-16"
    >
      {ready && (
        <div data-safe="hero" className="max-w-[44rem] land:max-w-[min(46rem,50vw)]">
          <div className="rise mono-kicker flex items-center gap-2.5 short:hidden" style={d(100)}>
            <span className="relative inline-block h-1.5 w-1.5 rounded-full bg-mint text-mint ping" />
            Session verified · Security portfolio
          </div>

          <h1
            className="rise mt-4 font-serif leading-[0.9] tracking-[-0.01em] text-[clamp(3.1rem,13.5vw,5.5rem)] land:text-[clamp(4rem,7.4vw,8.5rem)] short:mt-0 short:text-[clamp(2rem,6.4vw,3.4rem)]"
            style={d(180)}
          >
            Kumari Supriya
            <br />
            <span className="italic text-mint">Anand</span>
          </h1>

          <p className="rise mt-5 max-w-[34rem] text-[15px] leading-relaxed text-fog sm:text-base land:text-lg short:mt-2 short:text-[13px]" style={d(300)}>
            <span className="text-bone">{person.role}</span> at {person.employer}. I keep the right people connected to the
            right systems, across 90+ enterprise applications, and I can prove it with data.
          </p>

          <div className="rise pointer-events-auto mt-7 flex flex-wrap items-center gap-3 short:mt-3" style={d(420)}>
            <a
              href="#lifecycle"
              className="rounded-full bg-mint px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-void transition-transform hover:-translate-y-0.5"
            >
              Trace the access lifecycle
            </a>
            <a
              href="#contact"
              className="rounded-full border border-white/15 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-bone transition-colors hover:border-mint hover:text-mint"
            >
              Get in touch
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
