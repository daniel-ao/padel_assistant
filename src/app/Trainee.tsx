import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Mic, Send } from '../shared/icons'
import { buildPlan, defaultVariant, draftMessage, DRILLS, SKILLS, skillName, type MsgVariant, type Trainee } from './data'
import { Screen, Toast, useToast } from './AppShell'
import { useStore } from './store'

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const ago = (iso: string) => {
  const d = Math.round((Date.now() - new Date(iso).getTime()) / 864e5)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : `${Math.round(d / 7)} weeks ago`
}

function useTrainee(): Trainee | undefined {
  const { id } = useParams()
  return useStore().trainees.find((t) => t.id === id)
}

/* ---------- After confirm ---------- */

export function DoneScreen() {
  const { state } = useLocation() as { state?: { traineeId: string; packBefore: number; packAfter: number } }
  const store = useStore()
  if (!state) return <Navigate to="/app" replace />
  const t = store.trainees.find((x) => x.id === state.traineeId)!
  const counts = t.pack.type !== 'term'
  return (
    <Screen eyebrow="Saved" title={<>Done. <em>Vamos.</em></>}>
      <p className="screen__sub">
        {t.name}’s card, skill map and history are updated.
        {counts && ` Pack: ${state.packBefore} → ${state.packAfter} left.`}
      </p>
      <div className="stack">
        <Link to={`/app/t/${t.id}/message`} className="feature-card feature-card--msg">
          <span className="feature-card__k">Message ready</span>
          <span className="feature-card__v">Recap and homework, in {t.isMinor ? 'the parent’s' : 'their'} language</span>
          <span className="feature-card__go">Review and send →</span>
        </Link>
        <Link to={`/app/t/${t.id}/plan`} className="feature-card feature-card--plan">
          <span className="feature-card__k">Next session drafted</span>
          <span className="feature-card__v">From your drills, focused on {skillName(t.history[0].next).toLowerCase()}</span>
          <span className="feature-card__go">Open the plan →</span>
        </Link>
        {counts && state.packAfter <= 2 && (
          <Link to={`/app/t/${t.id}/message?renew=1`} className="feature-card feature-card--clay">
            <span className="feature-card__k">{state.packAfter === 0 ? 'Pack empty' : `${state.packAfter} lessons left`}</span>
            <span className="feature-card__v">A renewal message is drafted for you</span>
            <span className="feature-card__go">See it →</span>
          </Link>
        )}
        <button className="link-btn" onClick={() => store.undoLast(t.id)}>
          Undo this note
        </button>
      </div>
    </Screen>
  )
}

/* ---------- Trainee list ---------- */

export function TraineesScreen() {
  const { trainees } = useStore()
  return (
    <Screen eyebrow={`${trainees.length} trainees`} title="Trainees">
      <ul className="list">
        {trainees.map((t) => (
          <li key={t.id}>
            <Link to={`/app/t/${t.id}`} className="person">
              <span className="avatar">{t.groupOf ? 'G' : t.name.split(' ').map((p) => p[0]).join('')}</span>
              <span className="person__main">
                <b>
                  {t.name}
                  {t.isMinor && <span className="badge badge--minor">Minor</span>}
                </b>
                <small>
                  {t.groupOf ? t.groupOf.join(', ') : `${t.levelLabel} · ${t.rating.toFixed(1)}`} · last {t.history[0] ? ago(t.history[0].date) : 'never'}
                </small>
              </span>
              <PackPill t={t} />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

function PackPill({ t }: { t: Trainee }) {
  if (t.pack.type === 'term') return <span className="pill">Term</span>
  return <span className={`pill ${t.pack.left <= 2 ? 'pill--warn' : ''}`}>{t.pack.left} left</span>
}

/* ---------- Profile ---------- */

export function ProfileScreen() {
  const t = useTrainee()
  const [showStart, setShowStart] = useState(false)
  if (!t) return <Navigate to="/app/trainees" replace />
  const last = t.history[0]
  const langLabel = { en: 'EN', fr: 'FR', lb: t.script === 'arabic' ? 'LB · عربي' : 'LB · Arabizi' }[t.lang]
  return (
    <Screen back eyebrow="Profile" title={t.name}>
      <p className="screen__sub">
        {t.levelLabel} · {t.rating.toFixed(1)} · {langLabel}
        {t.isMinor && <span className="badge badge--minor">Minor · messages to {t.parent}</span>}
      </p>
      <p className="goal">Goal: {t.goal}</p>

      <div className="quick">
        <Link to={`/app/t/${t.id}/plan`} className="quick__btn">
          Next plan
        </Link>
        <Link to={`/app/t/${t.id}/message`} className="quick__btn">
          Message
        </Link>
        <span className="quick__btn quick__btn--static">
          <PackPill t={t} />
        </span>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Skill map · 1–5</h2>
          <button className="toggle" onClick={() => setShowStart((x) => !x)}>
            {showStart ? 'Show today' : 'Show 3 months ago'}
          </button>
        </div>
        {SKILLS.filter((s) => t.skills[s.id]).map((s, i) => {
          const v = t.skills[s.id]!
          const val = showStart ? v.start : v.now
          return (
            <div key={s.id} className="srow">
              <span className="srow__name">{s.en}</span>
              <span className="srow__track">
                <span className="srow__fill" style={{ width: `${(val / 5) * 100}%`, transitionDelay: `${i * 40}ms` }} />
                <span className="srow__start" style={{ left: `${(v.start / 5) * 100}%` }} />
              </span>
              <span className="srow__num">{val.toFixed(1)}</span>
            </div>
          )
        })}
        <p className="panel__foot">The thin line marks where they started.</p>
      </section>

      {last && (
        <section className="panel">
          <h2>Last session · {ago(last.date)}</h2>
          <p className="panel__p">
            {last.worked.map(skillName).join(', ')}. {last.weak.join('. ')}. Next: {skillName(last.next).toLowerCase()}.
          </p>
          {last.injury && <p className="injury">⚠ {last.injury}, {fmtDate(last.date)}</p>}
        </section>
      )}

      <section className="panel">
        <h2>History</h2>
        <ol className="history">
          {t.history.map((h) => (
            <li key={h.id}>
              <span className="history__date">{fmtDate(h.date)}</span>
              <span>
                <b>{h.worked.map(skillName).join(', ')}</b> · {h.minutes} min
                <small>
                  Good: {h.strengths.map(skillName).join(', ') || '—'} · To work: {h.weak.join(', ')}
                </small>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </Screen>
  )
}

/* ---------- Plan ---------- */

export function PlanScreen() {
  const params = useParams()
  return <PlanFor key={params.id ?? 'next'} id={params.id} />
}

function PlanFor({ id }: { id?: string }) {
  const params = { id }
  const store = useStore()
  const t = store.trainees.find((x) => x.id === (params.id ?? 'groupb'))
  const [minutes, setMinutes] = useState(t?.groupOf ? 90 : 60)
  const [swap, setSwap] = useState<Record<number, number>>({})
  const [listening, setListening] = useState(false)
  const [toast, setToast] = useToast()
  const blocks = useMemo(() => (t ? buildPlan(t, minutes, swap) : []), [t, minutes, swap])
  if (!t) return <Navigate to="/app" replace />
  const total = blocks.reduce((a, b) => a + b.minutes, 0)

  const voiceChange = () => {
    setListening(true)
    setTimeout(() => {
      setListening(false)
      setSwap((s) => ({ ...s, 1: (s[1] ?? 0) + 1 }))
      setToast('“Change the second drill, they’re tired today.” Done.')
    }, 1500)
  }

  return (
    <Screen back={!!params.id} eyebrow={`Plan · ${t.groupOf ? 'Group of 4' : 'Private'}`} title={`${t.name.split(' ')[0]} · ${minutes} min`}>
      <p className="screen__sub">Goal: {t.goal}</p>
      <div className="seg-app" role="tablist">
        {[60, 90].map((m) => (
          <button key={m} role="tab" aria-selected={minutes === m} className={minutes === m ? 'is-on' : ''} onClick={() => setMinutes(m)}>
            {m} min
          </button>
        ))}
      </div>
      <ol className="blocks">
        {blocks.map((b, i) => (
          <li key={`${i}-${b.drill?.id}`} className={`block ${b.drill ? '' : 'block--gap'}`}>
            <span className="block__min">
              {b.minutes}
              <small>′</small>
            </span>
            <span className="block__main">
              <small>{b.focus}</small>
              <b>{b.drill ? b.drill.name : 'No drill in your library fits yet'}</b>
              {b.drill && <span className="block__goal">{b.drill.goal}</span>}
              {b.variations?.map((v) => (
                <span key={v} className="block__var">
                  ↳ {v}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="blocks__total">Total {total} min · built from {t.history[0] ? `last session (${skillName(t.history[0].next).toLowerCase()} next)` : 'the goal'}</p>
      <div className="bottom-action">
        <button className={`big-btn big-btn--ghost ${listening ? 'is-listening' : ''}`} onClick={voiceChange}>
          <Mic /> {listening ? 'Listening…' : 'Change by voice'}
        </button>
      </div>
      <Toast text={toast} />
    </Screen>
  )
}

/* ---------- Message ---------- */

const VARIANTS: { v: MsgVariant; label: string }[] = [
  { v: 'arabizi', label: 'Arabizi' },
  { v: 'arabic', label: 'عربي' },
  { v: 'fr', label: 'FR' },
  { v: 'en', label: 'EN' },
]

const RENEW: Record<MsgVariant, (first: string, fem: boolean) => string> = {
  en: (n) => `Hi ${n}! Only two lessons left on your pack 🎾 Do you want to renew? Vamos! 💪`,
  fr: (n) => `Salut ${n} ! Plus que deux leçons sur ton pack 🎾 Tu veux renouveler ? Vamos ! 💪`,
  arabizi: (n, f) => `Hi ${n}! Ba2yin bas 2 lessons bel pack 🎾 ${f ? 'Baddik tjaddidi' : 'Baddak tjadded'}? Yalla vamos! 💪`,
  arabic: (n, f) => `هاي ${n}! باقي بس درسين بالـ pack 🎾 ${f ? 'بدّك تجدّدي' : 'بدّك تجدّد'}؟ يلّا vamos! 💪`,
}

export function MessageScreen() {
  const t = useTrainee()
  const { search } = useLocation()
  const renew = new URLSearchParams(search).has('renew')
  const [v, setV] = useState<MsgVariant | null>(null)
  const [edited, setEdited] = useState<Record<string, string>>({})
  if (!t) return <Navigate to="/app/trainees" replace />
  const variant = v ?? defaultVariant(t)
  const last = t.history[0]
  const first = (t.isMinor ? t.parent ?? t.name : t.name).split(' ')[0]
  const fem = (t.isMinor ? t.parentGender : t.gender) === 'f'
  const base = renew ? RENEW[variant](first, fem) : last ? draftMessage(t, last, variant) : ''
  const key = `${renew}-${variant}`
  const text = edited[key] ?? base
  const to = t.isMinor ? `${t.parent} (parent)` : t.groupOf ? `${t.name} WhatsApp group` : t.name
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`

  return (
    <Screen back eyebrow={renew ? 'Renewal' : 'Message'} title={`To ${to.split(' (')[0]}`}>
      <p className="screen__sub">
        {t.isMinor ? 'Minor: this goes to the parent only' : 'Their language and register'} · nothing is sent until you press send
      </p>
      <div className="seg-app" role="tablist" aria-label="Language">
        {VARIANTS.map((x) => (
          <button key={x.v} role="tab" aria-selected={variant === x.v} className={variant === x.v ? 'is-on' : ''} onClick={() => setV(x.v)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="wa">
        <textarea
          className="wa__bubble"
          dir={variant === 'arabic' ? 'rtl' : 'ltr'}
          value={text}
          onChange={(e) => setEdited({ ...edited, [key]: e.target.value })}
          rows={8}
          aria-label="Message text"
        />
      </div>
      <div className="bottom-action">
        <a className="big-btn" href={wa} target="_blank" rel="noreferrer">
          <Send /> Send on WhatsApp
        </a>
        <p className="bottom-action__hint">Opens WhatsApp with the text ready. You choose the chat and press send.</p>
      </div>
    </Screen>
  )
}

/* ---------- Drills ---------- */

export function DrillsScreen() {
  const [f, setF] = useState<string | null>(null)
  const [toast, setToast] = useToast()
  const list = DRILLS.filter((d) => !f || d.strokes.includes(f as never))
  const used = Array.from(new Set(DRILLS.flatMap((d) => d.strokes)))
  return (
    <Screen eyebrow={`${DRILLS.length} drills · your method`} title="Drill library">
      <div className="chips chips--scroll">
        <button className={`chip ${!f ? 'is-on' : ''}`} onClick={() => setF(null)}>
          All
        </button>
        {used.map((s) => (
          <button key={s} className={`chip ${f === s ? 'is-on' : ''}`} onClick={() => setF(s)}>
            {skillName(s)}
          </button>
        ))}
      </div>
      <ul className="list">
        {list.map((d) => (
          <li key={d.id} className="drill">
            <b>{d.name}</b>
            <span>{d.goal}</span>
            <span className="drill__tags">
              <i>{d.players} player{d.players > 1 ? 's' : ''}</i>
              <i>{d.balls}</i>
              <i>{d.level}</i>
              {d.strokes.map((s) => (
                <i key={s}>{skillName(s)}</i>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="bottom-action">
        <button className="big-btn big-btn--ghost" onClick={() => setToast('Describe the drill out loud once. It will be tagged for you.')}>
          <Mic /> Add a drill by voice
        </button>
      </div>
      <Toast text={toast} />
    </Screen>
  )
}
