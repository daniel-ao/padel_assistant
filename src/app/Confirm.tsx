import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Check } from '../shared/icons'
import { SKILLS, skillName, type SkillId } from './data'
import { Screen } from './AppShell'
import { useStore } from './store'

type Field = 'worked' | 'strengths' | 'weak' | 'next' | 'mood' | null

export function ConfirmScreen() {
  const store = useStore()
  const nav = useNavigate()
  const [note, setNote] = useState(store.pending)
  const [open, setOpen] = useState<Field>(null)
  const [transcript, setTranscript] = useState(false)
  if (!note) return <Navigate to="/app" replace />
  const t = store.trainees.find((x) => x.id === note.traineeId)!
  const counts = t.pack.type !== 'term'
  const after = Math.max(0, t.pack.left - 1)
  const unsure = (f: 'mood' | 'next') => note.unsure?.includes(f)

  const toggle = (key: 'worked' | 'strengths', s: SkillId) =>
    setNote({ ...note, [key]: note[key].includes(s) ? note[key].filter((x) => x !== s) : [...note[key], s] })

  const confirm = () => {
    const res = store.confirm(note)
    store.setPending(null)
    nav('/app/done', { state: { traineeId: t.id, ...res } })
  }

  const Row = ({ f, label, value, warn }: { f: Exclude<Field, null>; label: string; value: string; warn?: boolean }) => (
    <button className={`cf-row ${warn ? 'cf-row--unsure' : ''} ${open === f ? 'is-open' : ''}`} onClick={() => setOpen(open === f ? null : f)}>
      <span className="cf-row__k">{label}</span>
      <span className="cf-row__v">{value || '—'}</span>
      {warn && <span className="cf-row__flag">check</span>}
    </button>
  )

  const Picker = ({ k }: { k: 'worked' | 'strengths' }) => (
    <div className="chips">
      {SKILLS.map((s) => (
        <button key={s.id} className={`chip ${note[k].includes(s.id) ? 'is-on' : ''}`} onClick={() => toggle(k, s.id)}>
          {s.en}
        </button>
      ))}
    </div>
  )

  return (
    <Screen back eyebrow="Confirm" title={t.name}>
      <p className="screen__sub">
        {t.groupOf ? t.groupOf.join(', ') : `${t.levelLabel} · ${t.rating.toFixed(1)}`} · {note.minutes} min
        {t.isMinor && <span className="badge badge--minor">Minor</span>}
      </p>

      <div className="cf-card">
        <Row f="worked" label="Worked on" value={note.worked.map(skillName).join(', ')} />
        {open === 'worked' && <Picker k="worked" />}
        <Row f="strengths" label="Good" value={note.strengths.map(skillName).join(', ')} />
        {open === 'strengths' && <Picker k="strengths" />}
        <Row f="weak" label="To work" value={note.weak.join(' · ')} />
        {open === 'weak' && (
          <div className="chips">
            {note.weak.map((w, i) => (
              <button
                key={w}
                className="chip is-on"
                onClick={() => setNote({ ...note, weak: note.weak.filter((x) => x !== w), weakSkills: note.weakSkills.filter((_, j) => j !== i) })}
              >
                {w} ✕
              </button>
            ))}
          </div>
        )}
        <Row f="next" label="Next time" value={skillName(note.next)} warn={unsure('next')} />
        {open === 'next' && (
          <div className="chips">
            {SKILLS.map((s) => (
              <button key={s.id} className={`chip ${note.next === s.id ? 'is-on' : ''}`} onClick={() => { setNote({ ...note, next: s.id, unsure: note.unsure?.filter((u) => u !== 'next') }); setOpen(null) }}>
                {s.en}
              </button>
            ))}
          </div>
        )}
        {note.mood && <Row f="mood" label="Mood" value={note.mood} warn={unsure('mood')} />}
        {open === 'mood' && (
          <div className="chips">
            {['Good energy', 'Tired', 'Motivated', 'Frustrated'].map((m) => (
              <button key={m} className={`chip ${note.mood === m ? 'is-on' : ''}`} onClick={() => { setNote({ ...note, mood: m, unsure: note.unsure?.filter((u) => u !== 'mood') }); setOpen(null) }}>
                {m}
              </button>
            ))}
          </div>
        )}
        {note.injury && (
          <div className="cf-row cf-row--injury">
            <span className="cf-row__k">Injury</span>
            <span className="cf-row__v">{note.injury}</span>
            <button className="cf-row__x" onClick={() => setNote({ ...note, injury: undefined })} aria-label="Remove injury mention">
              ✕
            </button>
          </div>
        )}
      </div>

      <div className="effects">
        {counts ? (
          <span className={`effect ${after <= 2 ? 'effect--warn' : ''}`}>
            Pack {t.pack.left} → {after}
          </span>
        ) : (
          <span className="effect">Term group · not counted</span>
        )}
        {note.strengths.map((s) => (
          <span key={s} className="effect">
            {skillName(s)} ↑
          </span>
        ))}
        {counts && after <= 2 && after > 0 && <span className="effect effect--warn">Renewal message will be ready</span>}
        {counts && t.pack.left === 0 && <span className="effect effect--danger">Pack empty</span>}
      </div>

      <button className="link-btn" onClick={() => setTranscript((x) => !x)}>
        {transcript ? 'Hide' : 'Show'} what you said
      </button>
      {transcript && <p className="transcript">“{note.transcript}”</p>}

      <div className="bottom-action">
        <button className="big-btn" onClick={confirm}>
          <Check /> Confirm
        </button>
        <p className="bottom-action__hint">Tap any line to fix it. Nothing is saved until you confirm.</p>
      </div>
    </Screen>
  )
}
