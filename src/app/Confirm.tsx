import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Check } from '../shared/icons'
import { Screen } from './AppShell'
import { LEVELS, SKILLS, skillName, type Gender, type Level, type SkillId } from './data'
import { newTrainee, useStore, type Card } from './store'

type Field = 'who' | 'minutes' | 'worked' | 'strengths' | 'weak' | 'next' | 'mood'

function SkillPicker({ on, toggle }: { on: (s: SkillId) => boolean; toggle: (s: SkillId) => void }) {
  return (
    <div className="chips chips--panel">
      {SKILLS.map((s) => (
        <button key={s.id} className={`chip ${on(s.id) ? 'is-on' : ''}`} onClick={() => toggle(s.id)}>
          {s.en}
        </button>
      ))}
    </div>
  )
}

function Row(p: { f: Field; open: Field | null; setOpen: (f: Field | null) => void; label: string; value: string; flag?: boolean }) {
  return (
    <button className={`cf-row ${p.flag ? 'cf-row--unsure' : ''} ${p.open === p.f ? 'is-open' : ''}`} onClick={() => p.setOpen(p.open === p.f ? null : p.f)}>
      <span className="cf-row__k">{p.label}</span>
      <span className="cf-row__v">{p.value || <span className="cf-row__empty">Not said, tap to add</span>}</span>
      {p.flag && <span className="cf-row__flag">check</span>}
    </button>
  )
}

export function ConfirmScreen() {
  const store = useStore()
  const nav = useNavigate()
  const { state } = useLocation() as { state?: { unheard?: string[]; level?: Level } }
  const [card, setCard] = useState<Card | null>(store.draft)
  const [open, setOpen] = useState<Field | null>(store.draft?.target ? null : 'who')
  const [newName, setNewName] = useState(store.draft?.newName ?? '')
  const [newGender, setNewGender] = useState<Gender>('m')
  const [newLevel, setNewLevel] = useState<Level>(state?.level ?? 'Intermediate')
  const [transcript, setTranscript] = useState(false)
  if (!card) return <Navigate to="/app" replace />

  const rp = { open, setOpen }
  const set = (patch: Partial<Card>) => setCard({ ...card, ...patch })
  const toggleIn = (key: 'worked' | 'strengths', s: SkillId) => set({ [key]: card[key].includes(s) ? card[key].filter((x) => x !== s) : [...card[key], s] })
  const unheard = (f: string) => !!state?.unheard?.includes(f)

  const trainee = card.target?.kind === 'trainee' ? store.trainees.find((t) => t.id === card.target!.id) : undefined
  const group = card.target?.kind === 'group' ? store.groups.find((g) => g.id === card.target!.id) : undefined
  const members = group ? group.memberIds.map((id) => store.trainees.find((t) => t.id === id)!).filter(Boolean) : trainee ? [trainee] : []
  const nameOf = (id?: string) => store.trainees.find((t) => t.id === id)?.name.split(' ')[0]

  const createNew = () => {
    const t = { ...newTrainee(newName.trim()), gender: newGender, levelLabel: newLevel, rating: { Beginner: 1.5, Intermediate: 2.5, Advanced: 4 }[newLevel] }
    store.saveTrainee(t)
    setCard({ ...card, target: { kind: 'trainee', id: t.id }, newName: undefined })
    setOpen(null)
  }

  const confirm = () => {
    if (!card.target) return setOpen('who')
    const result = store.confirm(card)
    store.setDraft(null)
    nav('/app/done', { state: { card, result } })
  }

  const who = group ? group.name : trainee ? trainee.name : ''
  const pick = (target: Card['target']) => {
    set({ target, newName: undefined })
    setOpen(null)
  }

  return (
    <Screen back eyebrow="Check and confirm" title={who || card.newName || 'Who was it?'}>
      <p className="screen__sub">
        {group ? members.map((m) => m.name.split(' ')[0]).join(', ') : trainee ? `${trainee.levelLabel} · ${trainee.rating.toFixed(1)}` : 'Pick the player or group below'}
        {trainee?.isMinor && <span className="badge badge--minor">Minor</span>}
      </p>

      <div className="cf-card">
        <Row {...rp} f="who" label="Who" value={who} flag={!card.target} />
        {open === 'who' && (
          <div className="panel-in">
            {!card.target && (
              <div className="newp">
                <p className="field-label">{card.newName ? 'New player from your note' : 'New player'}</p>
                <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Name" />
                <div className="chips">
                  {(['m', 'f'] as Gender[]).map((g) => (
                    <button key={g} className={`chip ${newGender === g ? 'is-on' : ''}`} onClick={() => setNewGender(g)}>
                      {g === 'm' ? 'He' : 'She'}
                    </button>
                  ))}
                  {LEVELS.map((l) => (
                    <button key={l} className={`chip ${newLevel === l ? 'is-on' : ''}`} onClick={() => setNewLevel(l)}>
                      {l}
                    </button>
                  ))}
                </div>
                <button className="pill-btn pill-btn--dark" disabled={!newName.trim()} onClick={createNew}>
                  Create {newName.trim() || 'player'}
                </button>
              </div>
            )}
            {(store.trainees.length > 0 || store.groups.length > 0) && <p className="field-label">{card.target ? 'Change to' : 'Or pick'}</p>}
            <div className="chips">
              {store.groups.map((g) => (
                <button key={g.id} className={`chip chip--group ${card.target?.id === g.id ? 'is-on' : ''}`} onClick={() => pick({ kind: 'group', id: g.id })}>
                  {g.name}
                </button>
              ))}
              {store.trainees.map((t) => (
                <button key={t.id} className={`chip ${card.target?.id === t.id ? 'is-on' : ''}`} onClick={() => pick({ kind: 'trainee', id: t.id })}>
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <Row {...rp} f="minutes" label="Length" value={`${card.minutes} min`} flag={unheard('minutes')} />
        {open === 'minutes' && (
          <div className="chips chips--panel">
            {[45, 60, 75, 90, 120].map((m) => (
              <button key={m} className={`chip ${card.minutes === m ? 'is-on' : ''}`} onClick={() => { set({ minutes: m }); setOpen(null) }}>
                {m} min
              </button>
            ))}
          </div>
        )}

        <Row {...rp} f="worked" label="Worked on" value={card.worked.map(skillName).join(', ')} />
        {open === 'worked' && <SkillPicker on={(s) => card.worked.includes(s)} toggle={(s) => toggleIn('worked', s)} />}

        <Row {...rp} f="strengths" label="Good" value={card.strengths.map(skillName).join(', ')} />
        {open === 'strengths' && <SkillPicker on={(s) => card.strengths.includes(s)} toggle={(s) => toggleIn('strengths', s)} />}

        <Row {...rp} f="weak" label="To work" value={card.weak.map((w) => (w.playerId ? `${nameOf(w.playerId)}: ` : '') + w.text).join(' · ')} />
        {open === 'weak' && (
          <div className="panel-in">
            {card.weak.map((w, i) => (
              <div key={i} className="weak-row">
                <span>
                  {w.playerId && <b>{nameOf(w.playerId)}: </b>}
                  {w.text}
                </span>
                <button className="weak-row__x" onClick={() => set({ weak: card.weak.filter((_, j) => j !== i) })} aria-label="Remove">
                  ✕
                </button>
              </div>
            ))}
            <p className="field-label">Add a point to work on{group ? ' (for the whole group)' : ''}</p>
            <SkillPicker on={() => false} toggle={(s) => set({ weak: [...card.weak, { text: `${skillName(s)} to work on`, skill: s }] })} />
          </div>
        )}

        <Row {...rp} f="next" label="Next time" value={card.next ? skillName(card.next) : ''} flag={unheard('next')} />
        {open === 'next' && <SkillPicker on={(s) => card.next === s} toggle={(s) => { set({ next: s }); setOpen(null) }} />}

        <Row {...rp} f="mood" label="Mood" value={card.mood ?? ''} />
        {open === 'mood' && (
          <div className="chips chips--panel">
            {['Good energy', 'Happy', 'Motivated', 'Tired', 'Frustrated'].map((m) => (
              <button key={m} className={`chip ${card.mood === m ? 'is-on' : ''}`} onClick={() => { set({ mood: card.mood === m ? undefined : m }); setOpen(null) }}>
                {m}
              </button>
            ))}
          </div>
        )}

        {card.injury && (
          <div className="cf-row cf-row--injury">
            <span className="cf-row__k">Injury</span>
            <span className="cf-row__v">{card.injury}</span>
            <button className="weak-row__x" onClick={() => set({ injury: undefined })} aria-label="Remove injury mention">
              ✕
            </button>
          </div>
        )}
      </div>

      {members.length > 0 && (
        <div className="effects">
          {members.map((m) =>
            m.pack.type === 'term' ? null : (
              <span key={m.id} className={`effect ${m.pack.left - 1 <= 2 ? 'effect--warn' : ''} ${m.pack.left === 0 ? 'effect--danger' : ''}`}>
                {group ? `${m.name.split(' ')[0]} ` : 'Pack '}
                {m.pack.left === 0 ? 'empty!' : `${m.pack.left} → ${m.pack.left - 1}`}
              </span>
            ),
          )}
          {members.every((m) => m.pack.type === 'term') && <span className="effect">Term, lessons not counted</span>}
          {card.strengths.map((s) => (
            <span key={s} className="effect">
              {skillName(s)} ↑
            </span>
          ))}
        </div>
      )}

      <button className="link-btn" onClick={() => setTranscript((x) => !x)}>
        {transcript ? 'Hide' : 'Show'} what you said
      </button>
      {transcript && <p className="transcript">“{card.transcript}”</p>}

      <div className="bottom-action">
        <button className="big-btn" onClick={confirm}>
          <Check /> {card.target ? 'Confirm' : 'Choose who first'}
        </button>
        <p className="bottom-action__hint">Tap any line to fix it. Nothing is saved until you confirm.</p>
      </div>
    </Screen>
  )
}
