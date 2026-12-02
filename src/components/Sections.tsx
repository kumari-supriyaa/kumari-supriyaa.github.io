import { useRef, useState, type ReactNode } from 'react'
import { education, experience, person, skillGroups, stats, thesis } from '../lib/data'
import { useInView } from '../lib/hooks'
import Console from './Console'

function Head({ n, kicker, children }: { n: string; kicker: string; children: ReactNode }) {
  return (
    <header className="mb-10 md:mb-14">
      <div className="mono-kicker flex items-center gap-3">
        <span className="text-mint">{n}</span>
        <span className="h-px w-8 bg-white/15" />
        {kicker}
      </div>
      <h2 className="mt-4 max-w-4xl font-serif text-[clamp(2.4rem,7vw,5.25rem)] leading-[0.95] tracking-[-0.01em]">{children}</h2>
    </header>
  )
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-out ${seen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

function About() {
  return (
    <section id="about" className="py-24 md:py-32">
      <div className={wrap}>
        <Head n="01" kicker="whoami">
          The right people, the right systems, <em className="text-mint">and proof.</em>
        </Head>
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="space-y-5 text-[16px] leading-relaxed text-fog md:text-lg lg:col-span-7">
            <p>
              I&rsquo;m an <span className="text-bone">Information Security Analyst at Wells Fargo</span>, where I work at the
              point where identity, risk and data meet: provisioning access across 90+ enterprise applications, assessing
              the risks behind it, and building the Power BI and SQL reporting that shows leadership exactly where they stand.
            </p>
            <p>
              My path runs through the whole access lifecycle. At <span className="text-bone">Infosys</span> I administered
              identities for a banking client. At <span className="text-bone">DXC Technology</span> I ran Active Directory,
              Exchange and UNIX security. Since 2021 I&rsquo;ve brought that together at Wells Fargo, deploying Okta, writing
              SOPs and turning audit data into decisions. Along the way I completed an MBA in Engineering Management in Germany.
            </p>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-panel font-mono text-[12.5px] leading-7">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-alert/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
                <span className="ml-3 text-[11px] text-fog">identity.json</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap px-5 py-4 text-fog" data-noswipe>
{`{
  `}<span className="text-sky">"name"</span>{`:     `}<span className="text-amber">"{person.name}"</span>{`,
  `}<span className="text-sky">"role"</span>{`:     `}<span className="text-amber">"{person.role}"</span>{`,
  `}<span className="text-sky">"org"</span>{`:      `}<span className="text-amber">"{person.employer}"</span>{`,
  `}<span className="text-sky">"since"</span>{`:    `}<span className="text-mint">2018</span>{`,
  `}<span className="text-sky">"focus"</span>{`:    [`}<span className="text-amber">"IAM"</span>, <span className="text-amber">"Risk"</span>, <span className="text-amber">"Reporting"</span>{`],
  `}<span className="text-sky">"mfa"</span>{`:      `}<span className="text-mint">true</span>{`,
  `}<span className="text-sky">"status"</span>{`:   `}<span className="text-amber">"open to conversations"</span>{`
}`}
              </pre>
            </div>
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="bg-void p-5 md:p-7">
              <dd className="font-serif text-[clamp(2.6rem,8vw,4.5rem)] leading-none text-bone">{s.value}</dd>
              <dt className="mt-3 text-[13px] leading-snug text-fog md:text-sm">{s.label}</dt>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="py-24 md:py-32">
      <div className={wrap}>
        <Head n="02" kicker="audit trail">
          Experience, <em className="text-mint">logged.</em>
        </Head>
        <ol className="relative">
          <span className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-mint/60 via-white/15 to-transparent md:left-[calc(12rem+7px)]" aria-hidden="true" />
          {experience.map((e, i) => (
            <li key={e.org} className="relative pb-14 pl-9 last:pb-0 md:grid md:grid-cols-[12rem_1fr] md:gap-0 md:pl-0">
              <span
                className={`absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 md:left-[12rem] ${
                  e.active ? 'border-mint bg-mint/30' : 'border-white/30 bg-void'
                }`}
                aria-hidden="true"
              />
              <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-fog md:mb-0 md:pr-8 md:pt-1 md:text-right">
                <div>
                  {e.from} → {e.to}
                </div>
                <div className={`mt-1 ${e.active ? 'text-mint' : 'text-fog/50'}`}>{e.active ? '● session active' : '○ session closed'}</div>
              </div>
              <Reveal delay={i * 60} className="md:pl-10">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">{e.org}</div>
                <h3 className="mt-2 font-serif text-[clamp(1.8rem,4.4vw,3rem)] leading-[1.02]">{e.role}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {e.tags.map((t) => (
                    <li key={t} className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-fog">
                      {t}
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-fog md:text-base">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span className="mt-[0.15em] font-mono text-mint">›</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="py-24 md:py-32">
      <div className={wrap}>
        <Head n="03" kicker="clearances">
          What I&rsquo;m <em className="text-mint">cleared</em> for.
        </Head>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => (
            <Reveal key={g.code} delay={i * 70} className={i === 4 ? 'sm:col-span-2 lg:col-span-1' : ''}>
              <article className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-panel p-6 transition-colors hover:border-mint/40">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fog">Level {String(i + 1).padStart(2, '0')}</span>
                  <span className="rounded border border-mint/40 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-mint">GRANTED</span>
                </div>
                <div className="mt-6 font-mono text-5xl tracking-tight text-white/10 transition-colors group-hover:text-mint/25">{g.code}</div>
                <h3 className="mt-2 font-serif text-3xl leading-tight">{g.title}</h3>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <li key={s} className="rounded-full bg-white/[0.05] px-3 py-1.5 text-[13px] text-bone/90">
                      {s}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Lab() {
  return (
    <section id="lab" className="py-24 md:py-32">
      <div className={wrap}>
        <Head n="04" kicker="query console">
          Questions I ask of <em className="text-mint">access data.</em>
        </Head>
        <p className="-mt-4 mb-10 max-w-2xl text-[15px] leading-relaxed text-fog md:text-base">
          A small console in the spirit of my day-to-day work: SQL that turns raw grants into audit-ready answers. Pick a
          question and run it. <span className="text-fog/70">(Synthetic demo data; the patterns are real.)</span>
        </p>
        <Console />
      </div>
    </section>
  )
}

function Research() {
  return (
    <section id="research" className="py-24 md:py-32">
      <div className={wrap}>
        <Head n="05" kicker="research & education">
          Beyond the <em className="text-mint">perimeter.</em>
        </Head>
        <Reveal>
          <article className="overflow-hidden rounded-3xl border border-white/10 bg-panel">
            <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="mono-kicker text-amber">{thesis.kind}</div>
                <h3 className="mt-3 font-serif text-[clamp(1.9rem,4vw,3rem)] leading-[1.02]">{thesis.title}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-fog">
                  How India&rsquo;s Unified Payments Interface could work beyond its borders: adoption drivers, financial
                  inclusion, regulation, and how it compares with other real-time payment systems.
                </p>
                <a
                  href={person.thesis}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-bone px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-void transition-colors hover:bg-mint"
                >
                  Read the thesis ↗
                </a>
              </div>
              <ol className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:col-span-7">
                {thesis.findings.map((f, i) => (
                  <li key={f.h} className={`bg-panel p-5 ${i === 4 ? 'sm:col-span-2' : ''}`}>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-mint">
                      {String(i + 1).padStart(2, '0')} · {f.h}
                    </div>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-bone/90">{f.p}</p>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        </Reveal>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {education.map((e, i) => (
            <Reveal key={e.school} delay={i * 80}>
              <article className="h-full rounded-2xl border border-white/10 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-fog">
                  <span>{e.years}</span>
                  <span>{e.place}</span>
                </div>
                <h3 className="mt-4 font-serif text-[1.9rem] leading-tight">{e.degree}</h3>
                <p className="mt-1 text-fog">{e.school}</p>
                <p className="mt-4 inline-flex rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-amber">{e.grade}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${person.email}`
    }
  }
  return (
    <section id="contact" className="relative overflow-hidden pb-36 pt-24 md:pt-32 land:pb-28">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] opacity-60"
        style={{ background: 'radial-gradient(60% 70% at 50% 100%, rgba(111,242,193,0.16), transparent 70%)' }}
        aria-hidden="true"
      />
      <div className={`${wrap} relative`}>
        <Head n="06" kicker="request access">
          Let&rsquo;s talk access, risk <em className="text-mint">&amp; reporting.</em>
        </Head>
        <p className="-mt-4 max-w-xl text-[16px] leading-relaxed text-fog md:text-lg">
          Open to conversations about IAM, security analysis, governance and risk, and security-data reporting roles.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={`mailto:${person.email}?subject=Hello%20Supriya`}
            className="group flex items-center justify-between gap-6 rounded-2xl bg-mint px-6 py-5 text-void transition-transform hover:-translate-y-0.5 sm:min-w-[22rem]"
          >
            <span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Email</span>
              <span className="block break-all text-lg font-medium">{person.email}</span>
            </span>
            <span className="text-2xl transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
          </a>
          <button
            type="button"
            onClick={copy}
            className="rounded-2xl border border-white/15 px-6 py-5 text-left font-mono text-[11px] uppercase tracking-[0.14em] text-fog transition-colors hover:border-mint hover:text-mint"
          >
            {copied ? '✓ Copied' : 'Copy email'}
          </button>
          <a
            href={person.linkedin}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-white/15 px-6 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-bone transition-colors hover:border-mint hover:text-mint"
          >
            LinkedIn ↗
          </a>
          <a
            href={person.cv}
            download
            className="rounded-2xl border border-white/15 px-6 py-5 font-mono text-[11px] uppercase tracking-[0.14em] text-bone transition-colors hover:border-mint hover:text-mint"
          >
            Download CV ↓
          </a>
        </div>

        <footer className="mt-24 flex flex-col gap-3 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-fog sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {person.name}</span>
          <span className="text-fog/60">Session closed cleanly · no cookies, no trackers</span>
          <a href="#top" className="text-bone hover:text-mint">
            Back to top ↑
          </a>
        </footer>
      </div>
    </section>
  )
}

export default function Sections() {
  return (
    <div className="pointer-events-auto relative bg-void">
      <div className="pointer-events-none absolute inset-x-0 -top-[14vh] h-[14vh] bg-gradient-to-b from-transparent to-void" aria-hidden="true" />
      <About />
      <Experience />
      <Skills />
      <Lab />
      <Research />
      <Contact />
    </div>
  )
}
