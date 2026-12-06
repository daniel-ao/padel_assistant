import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Send } from '../shared/icons'
import { Screen, Toast, useToast } from './AppShell'
import { buildPlan, defaultVariant, skillName, draftMessage, RENEW, type Level, type MsgVariant, type SessionEntry, type SkillId, type Trainee } from './data'
import { downloadPlanPdf } from './pdf'
import { useStore } from './store'

// Who a plan or message is for: one player, or a group with its players.
function useSubject() {
  const { id } = useParams()
  const { pathname } = useLocation()
  const store = useStore()
  const isGroup = pathname.startsWith('/app/g/')
  if (isGroup) {
    const g = store.groups.find((x) => x.id === id)
    if (!g) return null
    const members = g.memberIds.map((m) => store.trainees.find((t) => t.id === m)).filter(Boolean) as Trainee[]
    const counts: Record<string, number> = {}
    members.forEach((m) => (counts[m.levelLabel] = (counts[m.levelLabel] ?? 0) + 1))
    const level = ((Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as Level) ?? 'Intermediate') as Level
    return { kind: 'group' as const, id: g.id, name: g.name, goal: g.goal, level, members, last: g.history[0] as SessionEntry | undefined, lang: g.lang, script: g.script, trainee: undefined }
  }
  const t = store.trainees.find((x) => x.id === id)
  if (!t) return null
  return { kind: 'trainee' as const, id: t.id, name: t.name, goal: t.goal, level: t.levelLabel, members: [t], last: t.history[0], lang: t.lang, script: t.script, trainee: t }
}

const lastWeak = (t: Trainee, groupLast?: SessionEntry): SkillId | undefined =>
  groupLast?.weak.find((w) => w.playerId === t.id && w.skill)?.skill ?? t.history[0]?.weak.find((w) => w.skill && (!w.playerId || w.playerId === t.id))?.skill

/* ---------------- Plan ---------------- */

export function PlanScreen() {
  const s = useSubject()
  const store = useStore()
  const [minutes, setMinutes] = useState(() => (s?.kind === 'group' ? 90 : (s?.last?.minutes ?? 60)))
  const [swap, setSwap] = useState<Record<number, number>>({})
  const [toast, setToast] = useToast()
  const [busy, setBusy] = useState(false)
  const players = useMemo(() => (s?.kind === 'group' ? s.members.map((m) => ({ name: m.name, weak: lastWeak(m, s.last) })) : undefined), [s])
  const blocks = useMemo(() => (s ? buildPlan({ drills: store.drills, level: s.level, minutes, last: s.last, players, swap }) : []), [s, store.drills, minutes, players, swap])
  if (!s) return <Navigate to="/app/people" replace />
  const total = blocks.reduce((a, b) => a + b.minutes, 0)
  const coach = localStorage.getItem('pa-coach') || 'Jad'

  const pdf = async () => {
    setBusy(true)
    try {
      await downloadPlanPdf({
        title: s.name,
        subtitle: `${s.kind === 'group' ? `Group of ${s.members.length}` : `${s.level} · ${s.trainee!.rating.toFixed(1)}`} · ${minutes} minutes`,
        coach,
        goal: s.goal,
        minutes,
        blocks,
        lastSession: s.last ? { date: s.last.date, worked: s.last.worked, weak: s.last.weak.map((w) => (/[\u0600-\u06FF]/.test(w.text) ? `${w.playerId ? `${store.trainees.find((t) => t.id === w.playerId)?.name ?? ''}: ` : ''}${w.skill ? skillName(w.skill) : 'see last note'}` : w.text)), next: s.last.next } : undefined,
        players:
          s.kind === 'group'
            ? s.members.map((m) => {
                const w = lastWeak(m, s.last)
                return { name: m.name, focus: w ? `Extra work on ${skillName(w).toLowerCase()}` : 'Group focus', pack: m.pack.type === 'term' ? 'Term' : `${m.pack.left} left` }
              })
            : undefined,
        skills: s.trainee?.skills,
      })
      setToast('PDF downloaded')
    } catch {
      setToast('The PDF could not be made here. Try in another browser.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen back eyebrow={`Plan · ${s.kind === 'group' ? `Group of ${s.members.length}` : 'Private'}`} title={`${s.name.split(' ')[0]} · ${minutes} min`}>
      <p className="screen__sub">{s.last ? `Built from the last session (${new Date(s.last.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}) and your drills.` : 'No session yet: built from your drills. Debrief once to make it personal.'}</p>
      <div className="seg-app" role="tablist">
        {[60, 75, 90].map((m) => (
          <button key={m} role="tab" aria-selected={minutes === m} className={minutes === m ? 'is-on' : ''} onClick={() => setMinutes(m)}>
            {m} min
          </button>
        ))}
      </div>
      {!store.drills.length && (
        <div className="welcome">
          <p>Your drill library is empty, so the plan has gaps. Add your own drills, or start from the starter set.</p>
          <div className="welcome__row">
            <button className="pill-btn pill-btn--dark" onClick={store.addStarterDrills}>
              Add starter drills
            </button>
            <Link className="pill-btn" to="/app/drills">
              My drills
            </Link>
          </div>
        </div>
      )}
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
            {i > 0 && b.drill && (
              <button className="block__swap" onClick={() => setSwap((x) => ({ ...x, [i]: (x[i] ?? 0) + 1 }))} aria-label="Another drill">
                ↻
              </button>
            )}
          </li>
        ))}
      </ol>
      <p className="blocks__total">Total {total} min · tap ↻ for another drill with the same focus</p>
      <div className="bottom-action">
        <button className="big-btn" onClick={pdf} disabled={busy}>
          {busy ? 'Making the PDF…' : 'Download the plan (PDF)'}
        </button>
      </div>
      <Toast text={toast} />
    </Screen>
  )
}

/* ---------------- Message ---------------- */

const VARIANTS: { v: MsgVariant; label: string }[] = [
  { v: 'arabizi', label: 'Arabizi' },
  { v: 'arabic', label: 'عربي' },
  { v: 'fr', label: 'FR' },
  { v: 'en', label: 'EN' },
]

export function MessageScreen() {
  const s = useSubject()
  const { search } = useLocation()
  const renew = new URLSearchParams(search).has('renew')
  const [v, setV] = useState<MsgVariant | null>(null)
  const [edited, setEdited] = useState<Record<string, string>>({})
  const [toast, setToast] = useToast()
  if (!s) return <Navigate to="/app/people" replace />
  const variant = v ?? defaultVariant(s.lang, s.script)
  const t = s.trainee
  const minor = t?.isMinor ? { parent: t.parent || 'there', parentGender: t.parentGender } : undefined

  let base = ''
  if (renew && t) {
    const first = (minor ? minor.parent : t.name).split(' ')[0]
    base = RENEW[variant](first, (minor ? minor.parentGender : t.gender) === 'f', t.pack.left)
  } else if (s.last) {
    const perPlayer =
      s.kind === 'group'
        ? s.members.flatMap((m) => {
            const sk = s.last!.weak.find((w) => w.playerId === m.id && w.skill)?.skill
            return sk ? [{ name: m.name.split(' ')[0], skill: sk }] : []
          })
        : undefined
    base = draftMessage(
      {
        first: s.kind === 'group' ? s.name : t!.name.split(' ')[0],
        who: s.kind === 'group' ? 'pl' : t!.gender,
        minor,
        weakSkills: s.last.weak.filter((w) => !w.playerId).flatMap((w) => (w.skill ? [w.skill] : [])),
        next: s.last.next,
        perPlayer,
      },
      variant,
    )
  }
  const key = `${renew}-${variant}`
  const text = edited[key] ?? base
  const to = minor ? `${minor.parent} (parent)` : s.kind === 'group' ? `${s.name} group chat` : s.name
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`

  return (
    <Screen back eyebrow={renew ? 'Pack renewal' : 'Message'} title={`To ${to.split(' (')[0]}`}>
      <p className="screen__sub">{minor ? 'Under 18: this goes to the parent only.' : 'In their language and register.'} Nothing is sent until you press send.</p>
      {!base && <p className="note-warn">No session yet. Debrief once and the recap writes itself.</p>}
      <div className="seg-app" role="tablist" aria-label="Language">
        {VARIANTS.map((x) => (
          <button key={x.v} role="tab" aria-selected={variant === x.v} className={variant === x.v ? 'is-on' : ''} onClick={() => setV(x.v)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="wa">
        <textarea className="wa__bubble" dir={variant === 'arabic' ? 'rtl' : 'ltr'} value={text} onChange={(e) => setEdited({ ...edited, [key]: e.target.value })} rows={9} aria-label="Message text" />
      </div>
      <div className="bottom-action">
        <a className="big-btn" href={wa} target="_blank" rel="noreferrer">
          <Send /> Send on WhatsApp
        </a>
        <button
          className="link-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text)
              setToast('Copied')
            } catch {
              setToast('Select the text and copy it')
            }
          }}
        >
          Copy the text
        </button>
      </div>
      <Toast text={toast} />
    </Screen>
  )
}
