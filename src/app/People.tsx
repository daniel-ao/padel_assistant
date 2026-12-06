import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Mic } from '../shared/icons'
import { Screen } from './AppShell'
import { LEVELS, SKILLS, skillName, type Gender, type Group, type Lang, type Script, type Trainee } from './data'
import { newTrainee, useStore, type Card, type ConfirmResult } from './store'

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const ago = (iso?: string) => {
  if (!iso) return 'no session yet'
  const d = Math.round((Date.now() - new Date(iso).getTime()) / 864e5)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : `${Math.round(d / 7)} weeks ago`
}
const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export function PackPill({ t }: { t: Trainee }) {
  if (t.pack.type === 'term') return <span className="pill">Term</span>
  return <span className={`pill ${t.pack.left <= 2 ? 'pill--warn' : ''}`}>{t.pack.left} left</span>
}

/* ---------------- After confirm ---------------- */

export function DoneScreen() {
  const { state } = useLocation() as { state?: { card: Card; result: ConfirmResult } }
  const store = useStore()
  const nav = useNavigate()
  if (!state?.card.target) return <Navigate to="/app" replace />
  const { card, result } = state
  const base = card.target!.kind === 'group' ? `/app/g/${card.target!.id}` : `/app/t/${card.target!.id}`
  const name = card.target!.kind === 'group' ? store.groups.find((g) => g.id === card.target!.id)?.name : store.trainees.find((t) => t.id === card.target!.id)?.name
  const low = result.packs.filter((p) => p.after <= 2)
  return (
    <Screen eyebrow="Saved" title={<>Done. <em>Vamos.</em></>}>
      <p className="screen__sub">
        {name}: card, skill map and history updated.
        {result.packs.length > 0 && ` Packs: ${result.packs.map((p) => `${store.trainees.find((t) => t.id === p.id)?.name.split(' ')[0]} ${p.before} → ${p.after}`).join(', ')}.`}
      </p>
      <div className="stack">
        <Link to={`${base}/message`} className="feature-card feature-card--msg">
          <span className="feature-card__k">Message ready</span>
          <span className="feature-card__v">Recap and homework, in their language</span>
          <span className="feature-card__go">Review and send →</span>
        </Link>
        <Link to={`${base}/plan`} className="feature-card feature-card--plan">
          <span className="feature-card__k">Next session drafted</span>
          <span className="feature-card__v">From your drills{card.next ? `, focused on ${skillName(card.next).toLowerCase()}` : ''}. PDF ready to download.</span>
          <span className="feature-card__go">Open the plan →</span>
        </Link>
        {low.map((p) => (
          <Link key={p.id} to={`/app/t/${p.id}/message?renew=1`} className="feature-card feature-card--clay">
            <span className="feature-card__k">
              {store.trainees.find((t) => t.id === p.id)?.name.split(' ')[0]}: {p.after === 0 ? 'pack empty' : `${p.after} lesson${p.after > 1 ? 's' : ''} left`}
            </span>
            <span className="feature-card__v">A renewal message is ready</span>
            <span className="feature-card__go">See it →</span>
          </Link>
        ))}
        <Link to="/app" className="pill-btn">
          New debrief
        </Link>
        <button
          className="link-btn"
          onClick={() => {
            store.undo(card, result)
            store.setDraft(card)
            nav('/app/confirm', { replace: true })
          }}
        >
          Undo and edit this note
        </button>
      </div>
    </Screen>
  )
}

/* ---------------- Lists ---------------- */

export function PeopleScreen() {
  const store = useStore()
  const [tab, setTab] = useState<'players' | 'groups'>(() => (sessionStorage.getItem('pa-people') as 'groups') ?? 'players')
  const choose = (t: 'players' | 'groups') => {
    setTab(t)
    sessionStorage.setItem('pa-people', t)
  }
  return (
    <Screen eyebrow={`${store.trainees.length} players · ${store.groups.length} groups`} title="Players">
      <div className="seg-app" role="tablist">
        <button role="tab" aria-selected={tab === 'players'} className={tab === 'players' ? 'is-on' : ''} onClick={() => choose('players')}>
          Players
        </button>
        <button role="tab" aria-selected={tab === 'groups'} className={tab === 'groups' ? 'is-on' : ''} onClick={() => choose('groups')}>
          Groups
        </button>
      </div>
      {tab === 'players' ? (
        <>
          <Link to="/app/t/new" className="add-row">
            + New player
          </Link>
          {!store.trainees.length && <Empty />}
          <ul className="list">
            {store.trainees.map((t) => (
              <li key={t.id}>
                <Link to={`/app/t/${t.id}`} className="person">
                  <span className="avatar">{initials(t.name)}</span>
                  <span className="person__main">
                    <b>
                      {t.name}
                      {t.isMinor && <span className="badge badge--minor">Minor</span>}
                    </b>
                    <small>
                      {t.levelLabel} · {t.rating.toFixed(1)} · last {ago(t.history[0]?.date)}
                    </small>
                  </span>
                  <PackPill t={t} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Link to="/app/g/new" className="add-row">
            + New group
          </Link>
          {!store.groups.length && <p className="empty-note">No group yet. A group is 2 to 4 players you coach together. Create one, then debrief it in one note.</p>}
          <ul className="list">
            {store.groups.map((g) => (
              <li key={g.id}>
                <Link to={`/app/g/${g.id}`} className="person">
                  <span className="avatar avatar--group">{g.memberIds.length}</span>
                  <span className="person__main">
                    <b>{g.name}</b>
                    <small>
                      {g.memberIds.map((id) => store.trainees.find((t) => t.id === id)?.name.split(' ')[0]).filter(Boolean).join(', ') || 'No players yet'} · last {ago(g.history[0]?.date)}
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  )
}

function Empty() {
  const store = useStore()
  return (
    <div className="welcome">
      <p>No players yet. Add your first one, or load the examples to try things out.</p>
      <div className="welcome__row">
        <button className="pill-btn pill-btn--dark" onClick={store.loadExamples}>
          Load examples
        </button>
      </div>
    </div>
  )
}

/* ---------------- Player form ---------------- */

function Choice<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="chips">
      {options.map(([v, l]) => (
        <button key={v} type="button" className={`chip ${value === v ? 'is-on' : ''}`} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}

export function TraineeForm() {
  const { id } = useParams()
  const store = useStore()
  const nav = useNavigate()
  const existing = store.trainees.find((t) => t.id === id)
  const [t, setT] = useState<Trainee>(() => existing ?? newTrainee())
  const [sure, setSure] = useState(false)
  const set = (p: Partial<Trainee>) => setT({ ...t, ...p })
  const save = () => {
    store.saveTrainee({ ...t, name: t.name.trim() })
    nav(`/app/t/${t.id}`, { replace: true })
  }
  return (
    <Screen back eyebrow={existing ? 'Edit player' : 'New player'} title={t.name || 'New player'}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (t.name.trim()) save() }}>
        <label className="field">
          <span className="field-label">Name</span>
          <input className="input" value={t.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Rami Saleh" autoFocus={!existing} />
        </label>
        <div className="field">
          <span className="field-label">For messages in Lebanese</span>
          <Choice<Gender> value={t.gender} options={[['m', 'He'], ['f', 'She']]} onChange={(gender) => set({ gender })} />
        </div>
        <div className="field">
          <span className="field-label">Level</span>
          <Choice value={t.levelLabel} options={LEVELS.map((l) => [l, l])} onChange={(levelLabel) => set({ levelLabel })} />
          <div className="rating">
            <input type="range" min={0} max={7} step={0.5} value={t.rating} onChange={(e) => set({ rating: +e.target.value })} aria-label="Rating 0 to 7" />
            <b>{t.rating.toFixed(1)}</b>
          </div>
        </div>
        <div className="field">
          <span className="field-label">Writes in</span>
          <Choice<Lang> value={t.lang} options={[['lb', 'Lebanese'], ['fr', 'Français'], ['en', 'English']]} onChange={(lang) => set({ lang })} />
          {t.lang === 'lb' && <Choice<Script> value={t.script === 'latin' ? 'arabizi' : t.script} options={[['arabizi', 'Arabizi (3, 7, 2)'], ['arabic', 'عربي']]} onChange={(script) => set({ script })} />}
        </div>
        <div className="field">
          <span className="field-label">Under 18</span>
          <Choice value={t.isMinor ? 'y' : 'n'} options={[['n', 'No'], ['y', 'Yes, messages go to a parent']]} onChange={(v) => set({ isMinor: v === 'y' })} />
          {t.isMinor && (
            <>
              <input className="input" value={t.parent ?? ''} onChange={(e) => set({ parent: e.target.value })} placeholder="Parent’s name" />
              <Choice<Gender> value={t.parentGender ?? 'f'} options={[['f', 'Mother'], ['m', 'Father']]} onChange={(parentGender) => set({ parentGender })} />
            </>
          )}
        </div>
        <div className="field">
          <span className="field-label">Pack</span>
          <Choice
            value={t.pack.type}
            options={[['10', '10 lessons'], ['single', 'Single lesson'], ['term', 'Group term']]}
            onChange={(type) => set({ pack: { type, total: type === '10' ? 10 : type === 'single' ? 1 : 0, left: type === '10' ? 10 : type === 'single' ? 1 : 0 } })}
          />
          {t.pack.type !== 'term' && (
            <div className="stepper">
              <button type="button" onClick={() => set({ pack: { ...t.pack, left: Math.max(0, t.pack.left - 1) } })} aria-label="One less">
                −
              </button>
              <span>
                <b>{t.pack.left}</b> lesson{t.pack.left === 1 ? '' : 's'} left
              </span>
              <button type="button" onClick={() => set({ pack: { ...t.pack, left: t.pack.left + 1, total: Math.max(t.pack.total, t.pack.left + 1) } })} aria-label="One more">
                +
              </button>
            </div>
          )}
        </div>
        <label className="field">
          <span className="field-label">Goal</span>
          <input className="input" value={t.goal} onChange={(e) => set({ goal: e.target.value })} placeholder="e.g. Win more points at the net" />
        </label>
        <button className="big-btn" type="submit" disabled={!t.name.trim()}>
          Save player
        </button>
        {existing && (
          <button
            type="button"
            className={`link-btn link-btn--danger`}
            onClick={() => {
              if (!sure) return setSure(true)
              store.deleteTrainee(t.id)
              nav('/app/people', { replace: true })
            }}
          >
            {sure ? `Tap again to delete ${t.name} and their history` : 'Delete this player'}
          </button>
        )}
      </form>
    </Screen>
  )
}

/* ---------------- Group form ---------------- */

export function GroupForm() {
  const { id } = useParams()
  const store = useStore()
  const nav = useNavigate()
  const existing = store.groups.find((g) => g.id === id)
  const [g, setG] = useState<Group>(() => existing ?? { id: Math.random().toString(36).slice(2, 10), name: '', memberIds: [], goal: '', lang: 'lb', script: 'arabizi', history: [] })
  const [quick, setQuick] = useState('')
  const [sure, setSure] = useState(false)
  const set = (p: Partial<Group>) => setG({ ...g, ...p })
  const toggle = (tid: string) => set({ memberIds: g.memberIds.includes(tid) ? g.memberIds.filter((x) => x !== tid) : [...g.memberIds, tid] })
  const addQuick = () => {
    const name = quick.trim()
    if (!name) return
    const t = { ...newTrainee(name), pack: { type: 'term' as const, total: 0, left: 0 } }
    store.saveTrainee(t)
    set({ memberIds: [...g.memberIds, t.id] })
    setQuick('')
  }
  return (
    <Screen back eyebrow={existing ? 'Edit group' : 'New group'} title={g.name || 'New group'}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (g.name.trim()) { store.saveGroup({ ...g, name: g.name.trim() }); nav(`/app/g/${g.id}`, { replace: true }) } }}>
        <label className="field">
          <span className="field-label">Group name</span>
          <input className="input" value={g.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Tuesday 7 p.m." autoFocus={!existing} />
        </label>
        <div className="field">
          <span className="field-label">Players · {g.memberIds.length} chosen</span>
          <div className="chips">
            {store.trainees.map((t) => (
              <button key={t.id} type="button" className={`chip ${g.memberIds.includes(t.id) ? 'is-on' : ''}`} onClick={() => toggle(t.id)}>
                {g.memberIds.includes(t.id) ? '✓ ' : ''}
                {t.name}
              </button>
            ))}
          </div>
          <div className="quick-add">
            <input
              className="input"
              value={quick}
              onChange={(e) => setQuick(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addQuick()
                }
              }}
              placeholder="Add a new player by name"
            />
            <button type="button" className="pill-btn" onClick={addQuick} disabled={!quick.trim()}>
              Add
            </button>
          </div>
        </div>
        <div className="field">
          <span className="field-label">Group chat language</span>
          <Choice<Lang> value={g.lang} options={[['lb', 'Lebanese'], ['fr', 'Français'], ['en', 'English']]} onChange={(lang) => set({ lang })} />
          {g.lang === 'lb' && <Choice<Script> value={g.script === 'latin' ? 'arabizi' : g.script} options={[['arabizi', 'Arabizi'], ['arabic', 'عربي']]} onChange={(script) => set({ script })} />}
        </div>
        <label className="field">
          <span className="field-label">Goal</span>
          <input className="input" value={g.goal} onChange={(e) => set({ goal: e.target.value })} placeholder="e.g. Transitions to the net" />
        </label>
        <button className="big-btn" type="submit" disabled={!g.name.trim()}>
          Save group
        </button>
        {existing && (
          <button
            type="button"
            className="link-btn link-btn--danger"
            onClick={() => {
              if (!sure) return setSure(true)
              store.deleteGroup(g.id)
              nav('/app/people', { replace: true })
            }}
          >
            {sure ? 'Tap again to delete the group (players are kept)' : 'Delete this group'}
          </button>
        )}
      </form>
    </Screen>
  )
}

/* ---------------- Profile ---------------- */

export function ProfileScreen() {
  const { id } = useParams()
  const store = useStore()
  const t = store.trainees.find((x) => x.id === id)
  const [showStart, setShowStart] = useState(false)
  if (!t) return <Navigate to="/app/people" replace />
  const last = t.history[0]
  const langLabel = { en: 'English', fr: 'Français', lb: t.script === 'arabic' ? 'Lebanese · عربي' : 'Lebanese · Arabizi' }[t.lang]
  const groups = store.groups.filter((g) => g.memberIds.includes(t.id))
  const skills = SKILLS.filter((s) => t.skills[s.id])
  return (
    <Screen back eyebrow="Player" title={t.name} action={<Link to={`/app/t/${t.id}/edit`} className="pill-btn pill-btn--sm">Edit</Link>}>
      <p className="screen__sub">
        {t.levelLabel} · {t.rating.toFixed(1)} · {langLabel}
        {t.isMinor && <span className="badge badge--minor">Minor · messages to {t.parent || 'parent'}</span>}
      </p>
      {t.goal && <p className="goal">Goal: {t.goal}</p>}

      <Link to={`/app?who=t:${t.id}`} className="big-btn big-btn--inline">
        <Mic /> Debrief {t.name.split(' ')[0]}
      </Link>
      <div className="quick">
        <Link to={`/app/t/${t.id}/plan`} className="quick__btn">
          Next plan
        </Link>
        <Link to={`/app/t/${t.id}/message`} className="quick__btn">
          Message
        </Link>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Pack</h2>
          <PackPill t={t} />
        </div>
        {t.pack.type !== 'term' && (
          <div className="pack-actions">
            <button className="pill-btn pill-btn--sm" onClick={() => store.renewPack(t.id, 10)}>
              Renew: new 10-lesson pack
            </button>
            {t.pack.left <= 2 && (
              <Link className="pill-btn pill-btn--sm" to={`/app/t/${t.id}/message?renew=1`}>
                Renewal message
              </Link>
            )}
          </div>
        )}
        {groups.length > 0 && <p className="panel__foot">In {groups.map((g) => g.name).join(', ')}</p>}
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2>Skill map · 1–5</h2>
          {skills.length > 0 && (
            <button className="toggle" onClick={() => setShowStart((x) => !x)}>
              {showStart ? 'Show today' : 'Show the start'}
            </button>
          )}
        </div>
        {!skills.length && <p className="panel__p">Fills in from your notes: every stroke you mention gets a level.</p>}
        {skills.map((s, i) => {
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
        {skills.length > 0 && <p className="panel__foot">The thin line marks where they started.</p>}
      </section>

      {last && (
        <section className="panel">
          <h2>Last session · {ago(last.date)}</h2>
          <p className="panel__p">
            {last.worked.map(skillName).join(', ') || 'No strokes noted'}. {last.weak.map((w) => w.text).join('. ')}
            {last.next ? ` Next: ${skillName(last.next).toLowerCase()}.` : ''}
          </p>
          {last.injury && <p className="injury">⚠ {last.injury}, {fmtDate(last.date)}</p>}
        </section>
      )}

      <History entries={t.history} />
    </Screen>
  )
}

function History({ entries }: { entries: Trainee['history'] }) {
  const store = useStore()
  if (!entries.length) return null
  return (
    <section className="panel">
      <h2>History</h2>
      <ol className="history">
        {entries.map((h) => (
          <li key={h.id}>
            <span className="history__date">{fmtDate(h.date)}</span>
            <span>
              <b>{h.worked.map(skillName).join(', ') || 'Session'}</b> · {h.minutes} min
              {h.groupId && <em className="history__group"> · {store.groups.find((g) => g.id === h.groupId)?.name ?? 'group'}</em>}
              <small>
                Good: {h.strengths.map(skillName).join(', ') || '—'} · To work: {h.weak.map((w) => w.text).join(', ') || '—'}
              </small>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ---------------- Group page ---------------- */

export function GroupScreen() {
  const { id } = useParams()
  const store = useStore()
  const g = store.groups.find((x) => x.id === id)
  if (!g) return <Navigate to="/app/people" replace />
  const members = g.memberIds.map((m) => store.trainees.find((t) => t.id === m)).filter(Boolean) as Trainee[]
  return (
    <Screen back eyebrow={`Group · ${members.length} players`} title={g.name} action={<Link to={`/app/g/${g.id}/edit`} className="pill-btn pill-btn--sm">Edit</Link>}>
      {g.goal && <p className="goal">Goal: {g.goal}</p>}
      <Link to={`/app?who=g:${g.id}`} className="big-btn big-btn--inline">
        <Mic /> Debrief the group
      </Link>
      <div className="quick">
        <Link to={`/app/g/${g.id}/plan`} className="quick__btn">
          Next plan
        </Link>
        <Link to={`/app/g/${g.id}/message`} className="quick__btn">
          Group message
        </Link>
      </div>
      <section className="panel">
        <div className="panel__head">
          <h2>Players</h2>
          <Link to={`/app/g/${g.id}/edit`} className="toggle">
            Add or remove
          </Link>
        </div>
        {!members.length && <p className="panel__p">No players yet.</p>}
        <ul className="list">
          {members.map((t) => (
            <li key={t.id}>
              <Link to={`/app/t/${t.id}`} className="person person--flat">
                <span className="avatar">{initials(t.name)}</span>
                <span className="person__main">
                  <b>{t.name}</b>
                  <small>{t.history[0]?.weak.find((w) => w.playerId === t.id || !w.playerId)?.text ?? `${t.levelLabel} · ${t.rating.toFixed(1)}`}</small>
                </span>
                <PackPill t={t} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <History entries={g.history} />
    </Screen>
  )
}
