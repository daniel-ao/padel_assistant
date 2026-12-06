import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mic } from '../shared/icons'
import { Screen } from './AppShell'
import { EXAMPLE_NOTES } from './data'
import { ExampleNotes } from './Examples'
import { readNote } from './engine'
import { speechSupported, useSpeech } from './speech'
import { useStore, type Card } from './store'

const LANGS = [
  { code: 'ar-LB', label: 'Lebanese' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'en-GB', label: 'English' },
]

type Who = { kind: 'trainee' | 'group'; id: string } | null

export function DebriefScreen() {
  const store = useStore()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const pre = params.get('who')
  const [who, setWho] = useState<Who>(() => (pre ? { kind: pre.startsWith('g:') ? 'group' : 'trainee', id: pre.slice(2) } : null))
  const [lang, setLang] = useState(() => localStorage.getItem('pa-lang') ?? 'ar-LB')
  const [text, setText] = useState('')
  const speech = useSpeech((t) => setText((x) => (x ? `${x.replace(/\s+$/, '')} ${t}` : t)))
  const empty = !store.trainees.length && !store.groups.length

  const toggleMic = () => {
    if (speech.listening) speech.stop()
    else speech.start(lang)
  }

  const read = () => {
    speech.stop()
    const r = readNote(text, store, who ?? undefined)
    const target = r.target.kind === 'trainee' || r.target.kind === 'group' ? { kind: r.target.kind, id: r.target.id } : null
    const card: Card = {
      id: Math.random().toString(36).slice(2),
      transcript: text,
      target,
      newName: r.target.kind === 'new' ? r.target.name : undefined,
      minutes: r.minutes ?? 60,
      worked: r.worked,
      strengths: r.strengths,
      weak: r.weak,
      next: r.next,
      mood: r.mood,
      injury: r.injury,
    }
    store.setDraft(card)
    nav('/app/confirm', { state: { unheard: r.unheard, level: r.level } })
  }

  // Examples name example players: load them once, so the note finds who it is about.
  // The "new player" example is left out on purpose, to show how a new name is handled.
  const pickExample = (i: number) => {
    speech.stop()
    if (!store.trainees.some((t) => t.id.startsWith('ex-'))) store.loadExamples()
    setWho(null)
    setLang(EXAMPLE_NOTES[i].lang)
  }

  return (
    <Screen eyebrow="After the session" title="New debrief" action={<Link to="/app/settings" className="icon-btn" aria-label="Settings">⋯</Link>}>
      {empty && (
        <div className="welcome">
          <p>
            <b>Ready when you are.</b> Talk about your session and name the player. A new name becomes a new player when you
            confirm. Or load a few example players and drills to try it first.
          </p>
          <div className="welcome__row">
            <button className="pill-btn pill-btn--dark" onClick={store.loadExamples}>
              Load examples
            </button>
            <Link className="pill-btn" to="/app/t/new">
              Add a player
            </Link>
            <Link className="pill-btn" to="/app/g/new">
              Add a group
            </Link>
          </div>
        </div>
      )}

      <p className="field-label">Who did you coach?</p>
      <div className="chips chips--scroll">
        <button className={`chip ${!who ? 'is-on' : ''}`} onClick={() => setWho(null)}>
          I’ll say the name
        </button>
        {store.groups.map((g) => (
          <button key={g.id} className={`chip chip--group ${who?.id === g.id ? 'is-on' : ''}`} onClick={() => setWho({ kind: 'group', id: g.id })}>
            {g.name} · {g.memberIds.length}
          </button>
        ))}
        {store.trainees.map((t) => (
          <button key={t.id} className={`chip ${who?.id === t.id ? 'is-on' : ''}`} onClick={() => setWho({ kind: 'trainee', id: t.id })}>
            {t.name}
          </button>
        ))}
        <Link className="chip chip--add" to="/app/t/new">
          + Player
        </Link>
        <Link className="chip chip--add" to="/app/g/new">
          + Group
        </Link>
      </div>

      <div className="talk">
        <button type="button" className={`orb-btn ${speech.listening ? 'is-on' : ''}`} onClick={toggleMic} disabled={!speechSupported} aria-pressed={speech.listening}>
          <span className="orb-btn__ring" />
          <span className="orb-btn__core">
            {speech.listening ? (
              <span className="orb-btn__bars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <i key={i} style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
            ) : (
              <Mic />
            )}
          </span>
          <span className="sr-only">{speech.listening ? 'Stop' : 'Talk'}</span>
        </button>
        <div className="talk__side">
          <p className="talk__state">{!speechSupported ? 'Type your note' : speech.listening ? 'Listening… tap to stop' : 'Tap to talk'}</p>
          <div className="langs-mini" role="radiogroup" aria-label="I am speaking">
            {LANGS.map((l) => (
              <button
                key={l.code}
                role="radio"
                aria-checked={lang === l.code}
                className={lang === l.code ? 'is-on' : ''}
                onClick={() => {
                  setLang(l.code)
                  localStorage.setItem('pa-lang', l.code)
                  if (speech.listening) {
                    speech.stop()
                    setTimeout(() => speech.start(l.code), 250)
                  }
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {!speechSupported && <p className="note-warn">This browser has no voice dictation. Chrome, Edge or Safari have it. You can type the note below.</p>}
      {speech.error && <p className="note-warn">{speech.error}</p>}

      <div className="note">
        <textarea
          value={text + (speech.interim ? (text ? ' ' : '') + speech.interim : '')}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="e.g. Sophie, 60 minutes. Today we worked on the bandeja. Her backhand volley is late. Next time, wall exits."
          aria-label="Your note"
        />
        {text && (
          <button className="note__clear" onClick={() => setText('')}>
            Clear
          </button>
        )}
      </div>

      <ExampleNotes onText={setText} onPick={pickExample} />

      <div className="bottom-action">
        <button className="big-btn" onClick={read} disabled={!text.trim()}>
          Read my note
        </button>
        <p className="bottom-action__hint">You check everything on the next screen. Nothing is saved before you confirm.</p>
      </div>
    </Screen>
  )
}
