import { useEffect, useRef, useState } from 'react'
import { draftMessage, exampleData, type MsgVariant } from '../app/data'
import { Button } from '../shared/Button'
import { Pause, Play } from '../shared/icons'
import { LogoMark, Wordmark } from '../shared/Logo'
import { Phone } from './Phone'
import { useReveal, useScrollFade } from './useScrollFade'
import './landing.css'

const C = {
  ink: '#16201C',
  paper: '#F7F5EF',
  paper2: '#EFECE3',
  court: '#1D4A3E',
  clay: '#F3E2D9',
  soft: '#DCE7E1',
}

export function Landing() {
  const root = useRef<HTMLDivElement>(null)
  useScrollFade(root)
  useReveal(root)
  // Hash routing owns "#/…", so in-page links ("#how") scroll here instead of changing route.
  const onClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a')
    const href = a?.getAttribute('href')
    if (!href || !href.startsWith('#') || href.startsWith('#/')) return
    e.preventDefault()
    const id = href.slice(1)
    if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' })
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <div className="lp" ref={root} onClick={onClick}>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Marquee />
        <HowItWorks />
        <Languages />
        <SkillMap />
        <Numbers />
        <Principles />
        <Privacy />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}

/* ---------------- Nav ---------------- */

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <a href="#top" className="nav__brand" aria-label="Padel Assistant, back to top">
        <Wordmark />
      </a>
      <nav className="nav__links" aria-label="Sections">
        <a href="#how">How it works</a>
        <a href="#languages">Languages</a>
        <a href="#progress">Progress</a>
        <a href="#privacy">Privacy</a>
      </nav>
      <Button to="/app" variant="light">
        Open the app
      </Button>
    </header>
  )
}

/* ---------------- Hero ---------------- */

function Hero() {
  const ref = useRef<HTMLElement>(null)
  // The light follows the pointer, softly.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let x = 0.5
    let y = 0.45
    let tx = x
    let ty = y
    let raf = 0
    const tick = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      el.style.setProperty('--mx', `${x * 100}%`)
      el.style.setProperty('--my', `${y * 100}%`)
      raf = requestAnimationFrame(tick)
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = (e.clientX - r.left) / r.width
      ty = (e.clientY - r.top) / r.height
    }
    el.addEventListener('pointermove', move)
    raf = requestAnimationFrame(tick)
    return () => {
      el.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section id="top" className="hero" ref={ref} data-bg={C.ink} data-fg={C.paper}>
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__court" aria-hidden="true">
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none">
          <path d="M120 560 L360 120 H640 L880 560 Z M500 120 V560 M240 340 H760" />
        </svg>
      </div>
      <div className="hero__inner">
        <p className="eyebrow hero__eyebrow" data-reveal>
          For padel coaches · Beirut · v1
        </p>
        <h1 className="display hero__title">
          <span className="line" data-reveal>
            Talk for <em>thirty</em>
          </span>
          <span className="line" data-reveal style={{ transitionDelay: '90ms' }}>
            seconds. Remember
          </span>
          <span className="line" data-reveal style={{ transitionDelay: '180ms' }}>
            every <em>session.</em>
          </span>
        </h1>
        <div className="hero__aside" data-reveal style={{ transitionDelay: '300ms' }}>
          <p className="hero__lede">
            After each lesson, press one button and say what you saw, in Lebanese Arabic, French or English. The assistant
            writes the trainee’s card, updates their skill map, drafts the next session from your own drills, and prepares a
            message home in your tone.
          </p>
          <div className="hero__ctas">
            <Button to="/app" variant="light">
              Try the demo
            </Button>
            <Button href="#how" variant="ghost">
              See how it works
            </Button>
          </div>
        </div>
        <HeroOrb />
      </div>
      <ul className="hero__stats" data-reveal style={{ transitionDelay: '420ms' }}>
        <li>
          <b>1</b> tap to talk
        </li>
        <li>
          <b>3</b> languages, mixed freely
        </li>
        <li>
          <b>≤10 s</b> to confirm
        </li>
        <li>
          <b>0</b> free lessons from forgotten packs
        </li>
      </ul>
    </section>
  )
}

function HeroOrb() {
  const [held, setHeld] = useState(false)
  return (
    <button
      type="button"
      className={`orb ${held ? 'orb--held' : ''}`}
      onPointerDown={() => setHeld(true)}
      onPointerUp={() => setHeld(false)}
      onPointerLeave={() => setHeld(false)}
      aria-label="Hold to talk (a preview: the real recorder is in the app)"
    >
      <span className="orb__ring" />
      <span className="orb__ring orb__ring--2" />
      <span className="orb__ring orb__ring--3" />
      <span className="orb__core">
        <span className="orb__bars" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 110}ms` }} />
          ))}
        </span>
        <span className="orb__label">{held ? 'Listening…' : 'Hold to talk'}</span>
      </span>
    </button>
  )
}

/* ---------------- Problem ---------------- */

const PAINS = [
  { k: 'Knowledge is lost', v: 'What he sees in a lesson lives in his head, or in a voice note he never plays back.' },
  { k: 'Planning from memory', v: 'Sessions are prepared on the way to court. Mixed groups of four at 7 p.m. are the hardest.' },
  { k: 'Trainees don’t feel followed', v: 'Follow-up messages are rare, because there is never time between sessions.' },
  { k: 'Money leaks', v: 'Packs live in phone notes. Sometimes a 10-lesson pack quietly becomes twelve.' },
]

function Problem() {
  return (
    <section className="problem" data-bg={C.paper} data-fg={C.ink}>
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          01 · The problem
        </p>
        <h2 className="display h2" data-reveal>
          A lot happens on court. <em>Almost none of it</em> is written down.
        </h2>
        <div className="problem__grid">
          <blockquote className="quote" data-reveal>
            <span className="quote__num">400+</span>
            <p>“I have more than 400 voice notes to myself.”</p>
            <cite>Jad, on what happens after a session today</cite>
          </blockquote>
          <ol className="pains">
            {PAINS.map((p, i) => (
              <li key={p.k} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
                <span className="pains__n">0{i + 1}</span>
                <div>
                  <h3>{p.k}</h3>
                  <p>{p.v}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Marquee ---------------- */

const WORDS = ['bandeja', 'ya3tik el 3afye', 'víbora', 'split step', 'vamos', 'sortie de vitre', 'chiquita', 'يلّا', 'bajada', 'el marra el jeye', 'volée de revers', 'back glass']

function Marquee() {
  const [paused, setPaused] = useState(false)
  const row = (
    <div className="marquee__row">
      {WORDS.map((w, i) => (
        <span key={i} className={i % 2 ? 'marquee__w marquee__w--it' : 'marquee__w'}>
          {w}
          <LogoMark size={26} />
        </span>
      ))}
    </div>
  )
  return (
    <section className={`marquee ${paused ? 'is-paused' : ''}`} data-bg={C.paper} data-fg={C.ink} aria-label="Words the assistant understands">
      <div className="marquee__track">
        {row}
        {row}
      </div>
      <button type="button" className="marquee__toggle" onClick={() => setPaused((p) => !p)}>
        {paused ? <Play /> : <Pause />}
        <span className="sr-only">{paused ? 'Play motion' : 'Pause motion'}</span>
      </button>
    </section>
  )
}

/* ---------------- How it works (sticky phone) ---------------- */

const STEPS = [
  { t: 'Talk', d: 'One tap. Speak freely, in your own order and your own languages. On court 6 with no network, the note waits on the phone.' },
  { t: 'Structure', d: 'The note is transcribed, then split into who, strokes, strengths, weak points and next focus.' },
  { t: 'Confirm', d: 'A small card shows what was understood. Approve it in two seconds, or tap a line and fix it by voice.' },
  { t: 'Update', d: 'Profile, skill map and history update. One lesson comes off the pack, so lessons 11 and 12 never happen by accident.' },
  { t: 'Send', d: 'A recap and homework, in the trainee’s language and register. Parents only for minors. Nothing leaves without you.' },
]

function HowItWorks() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [])
  return (
    <section id="how" className="how" data-bg={C.court} data-fg={C.paper}>
      <div className="wrap how__grid">
        <div className="how__text">
          <p className="eyebrow" data-reveal>
            02 · One loop, after every session
          </p>
          <h2 className="display h2" data-reveal>
            From thirty seconds of talking to <em>everything else.</em>
          </h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li
                key={s.t}
                ref={(el) => {
                  refs.current[i] = el
                }}
                data-i={i}
                className={i === active ? 'is-active' : ''}
              >
                <span className="steps__n">0{i + 1}</span>
                <h3 className="display">{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="how__phone">
          <Phone active={active} />
          <div className="how__dots" aria-hidden="true">
            {STEPS.map((_, i) => (
              <i key={i} className={i === active ? 'is-active' : ''} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Languages ---------------- */

const SENTENCE: [string, 'lb' | 'fr' | 'en'][] = [
  ['Sophie, el', 'lb'],
  ['backhand volley', 'en'],
  ['ba3do', 'lb'],
  ['late,', 'en'],
  ['il faut travailler le', 'fr'],
  ['split step.', 'en'],
]

const VARIANTS: { v: MsgVariant; label: string }[] = [
  { v: 'arabizi', label: 'Arabizi' },
  { v: 'arabic', label: 'عربي' },
  { v: 'fr', label: 'Français' },
  { v: 'en', label: 'English' },
]

function Languages() {
  const [v, setV] = useState<MsgVariant>('arabizi')
  return (
    <section id="languages" className="langs" data-bg={C.clay} data-fg={C.ink}>
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          03 · Speaks like Beirut
        </p>
        <h2 className="display h2" data-reveal>
          Three languages <em>in one sentence</em> is just a normal sentence.
        </h2>
        <p className="langs__sentence display" data-reveal>
          {SENTENCE.map(([w, l], i) => (
            <span key={i} className={`lw lw--${l}`} style={{ transitionDelay: `${300 + i * 120}ms` }}>
              {w}{' '}
            </span>
          ))}
        </p>
        <div className="langs__key" data-reveal>
          <span className="lw lw--lb">Lebanese Arabic</span>
          <span className="lw lw--fr">French</span>
          <span className="lw lw--en">English</span>
        </div>

        <div className="langs__msg" data-reveal>
          <div className="langs__msg-copy">
            <h3 className="display">And it answers the way the trainee texts.</h3>
            <p>
              Spoken Lebanese, never formal Arabic. Arabizi with 3, 7 and 2, or Arabic script. French or English when that is
              what the trainee speaks. Warm, short, with your “vamos”.
            </p>
            <div className="seg" role="tablist" aria-label="Message language">
              {VARIANTS.map((x) => (
                <button
                  key={x.v}
                  role="tab"
                  aria-selected={v === x.v}
                  className={v === x.v ? 'is-on' : ''}
                  onClick={() => setV(x.v)}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>
          <div className="bubble-stage">
            {VARIANTS.map((x) => (
              <p key={x.v} className={`bubble ${v === x.v ? 'is-on' : ''}`} dir={x.v === 'arabic' ? 'rtl' : 'ltr'}>
                {draftMessage({ first: 'Karim', who: 'm', weakSkills: ['vibora'], next: 'chiquita' }, x.v)}
              </p>
            ))}
            <span className="bubble-stage__to">To Karim · after his 90 minutes</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Skill map ---------------- */

function SkillMap() {
  const [now, setNow] = useState(true)
  const rows = Object.entries(exampleData().trainees[0].skills) as [string, { start: number; now: number }][]
  return (
    <section id="progress" className="skills" data-bg={C.paper2} data-fg={C.ink}>
      <div className="wrap skills__grid">
        <div>
          <p className="eyebrow" data-reveal>
            04 · Progress you can show
          </p>
          <h2 className="display h2" data-reveal>
            An advanced forehand and a <em>beginner bandeja</em> can live in the same player.
          </h2>
          <p className="skills__lede" data-reveal>
            Every stroke gets its own level, from 1 to 5, moved a little by each confirmed note. After three months, show a
            trainee where they started and where they are now, because people quit when they feel they are not improving.
          </p>
          <div className="seg seg--dark" role="tablist" aria-label="Skill map period" data-reveal>
            <button role="tab" aria-selected={!now} className={!now ? 'is-on' : ''} onClick={() => setNow(false)}>
              3 months ago
            </button>
            <button role="tab" aria-selected={now} className={now ? 'is-on' : ''} onClick={() => setNow(true)}>
              Today
            </button>
          </div>
        </div>
        <div className="skillcard" data-reveal>
          <div className="skillcard__head">
            <div>
              <p className="skillcard__name display">Sophie Martin</p>
              <p className="skillcard__meta">Intermediate · 3.0 · 5 lessons left</p>
            </div>
            <span className="skillcard__badge">{now ? 'Today' : 'September'}</span>
          </div>
          {rows.map(([k, v], i) => (
            <div className="srow" key={k}>
              <span className="srow__name">{k === 'fhVolley' ? 'Fh volley' : k === 'bhVolley' ? 'Bh volley' : k === 'wallExits' ? 'Wall exits' : k[0].toUpperCase() + k.slice(1)}</span>
              <span className="srow__track">
                <span className="srow__fill" style={{ width: `${((now ? v!.now : v!.start) / 5) * 100}%`, transitionDelay: `${i * 50}ms` }} />
                <span className="srow__start" style={{ left: `${(v!.start / 5) * 100}%` }} />
              </span>
              <span className="srow__num">{(now ? v!.now : v!.start).toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Numbers ---------------- */

function Count({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400)
        setN(Math.round(to * (1 - (1 - p) ** 3)))
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return (
    <span ref={ref}>
      {prefix}
      {n}
      {suffix}
    </span>
  )
}

function Numbers() {
  return (
    <section className="numbers" data-bg={C.ink} data-fg={C.paper}>
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          05 · Why it pays
        </p>
        <div className="numbers__grid">
          <div data-reveal>
            <p className="numbers__big display">
              <Count to={200} prefix="$" />
            </p>
            <p>a month, the value of one trainee who stays. The app is priced at a fraction of that.</p>
          </div>
          <div data-reveal style={{ transitionDelay: '100ms' }}>
            <p className="numbers__big display">
              <Count to={30} suffix=" min" />
            </p>
            <p>a day of admin and planning we aim to give back, starting with Friday evenings.</p>
          </div>
          <div data-reveal style={{ transitionDelay: '200ms' }}>
            <p className="numbers__big display">
              <Count to={0} />
            </p>
            <p>unpaid lessons in the pilot. The pack counts itself, and a renewal message is ready at two left.</p>
          </div>
        </div>
        <blockquote className="numbers__quote display" data-reveal>
          “She pays 55 dollars an hour, <em>she expects me to remember.</em>”
        </blockquote>
      </div>
    </section>
  )
}

/* ---------------- Principles ---------------- */

const PRINCIPLES = [
  ['Voice first, always.', '“If I have to type, I won’t use it.”'],
  ['Seconds, not minutes.', '“Two seconds is OK. Not two minutes.”'],
  ['Your method, not the internet’s.', 'Plans use your own drills. Messages use your voice.'],
  ['No wrong advice.', 'Nothing reaches a trainee without you.'],
]

function Principles() {
  return (
    <section className="principles" data-bg={C.soft} data-fg={C.ink}>
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          06 · Four promises
        </p>
        <ul className="plist">
          {PRINCIPLES.map(([a, b], i) => (
            <li key={a} data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="plist__n">P{i + 1}</span>
              <span className="plist__a display">{a}</span>
              <span className="plist__b">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Privacy ---------------- */

const RULES = [
  ['Consent, once', 'Each trainee agrees once. Parents agree for minors.'],
  ['Encrypted', 'In transit and at rest, on trusted hosting.'],
  ['Health, kept minimal', '“Elbow pain, 12 Nov.” Short, factual, deletable. Never advice.'],
  ['One-tap erase', 'Any trainee can see or delete their data.'],
  ['Audio deleted', 'Voice is deleted after transcription, unless you keep it.'],
  ['Nothing shared', 'Not with the club, not with other coaches.'],
]

function Privacy() {
  return (
    <section id="privacy" className="privacy" data-bg={C.paper} data-fg={C.ink}>
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          07 · Privacy from day one
        </p>
        <h2 className="display h2" data-reveal>
          “I don’t want problems.” <em>Neither do we.</em>
        </h2>
        <div className="rules">
          {RULES.map(([a, b], i) => (
            <div className="rule" key={a} data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
              <span className="rule__n">G{i + 1}</span>
              <h3>{a}</h3>
              <p>{b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Closing ---------------- */

function Closing() {
  return (
    <section className="closing" data-bg={C.ink} data-fg={C.paper}>
      <div className="closing__fade" aria-hidden="true" />
      <div className="wrap closing__inner">
        <h2 className="display closing__title" data-reveal>
          Yalla, <em>vamos.</em>
        </h2>
        <p data-reveal>Four weeks to build, two weeks on court with ten trainees, then we look at what you used.</p>
        <div data-reveal>
          <Button to="/app" variant="light">
            Open the demo
          </Button>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <Wordmark />
        <p>Built for one coach in Beirut, on court from morning to 10 p.m. · v1 draft, December 2026</p>
      </div>
    </footer>
  )
}
