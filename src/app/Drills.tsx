import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Mic } from '../shared/icons'
import { Screen } from './AppShell'
import { SKILLS, skillName, uid, type Drill, type SkillId } from './data'
import { skillsIn } from './engine'
import { speechSupported, useSpeech } from './speech'
import { useStore } from './store'

export function DrillsScreen() {
  const store = useStore()
  const [f, setF] = useState<SkillId | null>(null)
  const list = store.drills.filter((d) => !f || d.strokes.includes(f))
  const used = SKILLS.filter((s) => store.drills.some((d) => d.strokes.includes(s.id)))
  return (
    <Screen eyebrow={`${store.drills.length} drills · your method`} title="Drill library">
      <Link to="/app/drills/new" className="add-row">
        + New drill, said or typed once
      </Link>
      {!store.drills.length && (
        <div className="welcome">
          <p>Plans only use drills from this library. Describe your favourite drills once, or start from a starter set you can edit.</p>
          <div className="welcome__row">
            <button className="pill-btn pill-btn--dark" onClick={store.addStarterDrills}>
              Add 12 starter drills
            </button>
          </div>
        </div>
      )}
      {used.length > 0 && (
        <div className="chips chips--scroll">
          <button className={`chip ${!f ? 'is-on' : ''}`} onClick={() => setF(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.id} className={`chip ${f === s.id ? 'is-on' : ''}`} onClick={() => setF(s.id)}>
              {s.en}
            </button>
          ))}
        </div>
      )}
      <ul className="list">
        {list.map((d) => (
          <li key={d.id}>
            <Link to={`/app/drills/${d.id}`} className="drill">
              <b>{d.name}</b>
              <span>{d.goal}</span>
              <span className="drill__tags">
                <i>
                  {d.players} player{d.players > 1 ? 's' : ''}
                </i>
                <i>{d.balls}</i>
                <i>{d.level}</i>
                {d.warmup && <i>Warm-up</i>}
                {d.strokes.map((s) => (
                  <i key={s}>{skillName(s)}</i>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

const LEVELS: Drill['level'][] = ['All', 'Beginner', 'Intermediate', 'Advanced']

export function DrillForm() {
  const { id } = useParams()
  const store = useStore()
  const nav = useNavigate()
  const existing = store.drills.find((d) => d.id === id)
  const [d, setD] = useState<Drill>(() => existing ?? { id: uid(), name: '', goal: '', players: 2, balls: 'Basket', level: 'All', strokes: [] })
  const [desc, setDesc] = useState('')
  const [sure, setSure] = useState(false)
  const set = (p: Partial<Drill>) => setD({ ...d, ...p })
  // Describe it once: strokes, players and level are picked up from the words.
  const describe = (t: string) => {
    setDesc(t)
    const strokes = skillsIn(t)
    const n = t.match(/(\d|one|two|three|four|un|deux|trois|quatre|wa7ad|tnen|tlete|arba3)\s*(players?|joueurs?|la3ibe|people)/i)
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, un: 1, deux: 2, trois: 3, quatre: 4, wa7ad: 1, tnen: 2, tlete: 3, arba3: 4 }
    const players = n ? (+n[1] || words[n[1].toLowerCase()] || d.players) : d.players
    const level = /beginner|débutant/i.test(t) ? 'Beginner' : /intermediate|intermédiaire/i.test(t) ? 'Intermediate' : /advanced|avancé/i.test(t) ? 'Advanced' : d.level
    const name = d.name || (t.match(/^(?:the\s+)?([^:,.]{3,40})[:,.]/i)?.[1] ?? '')
    setD({ ...d, strokes: strokes.length ? strokes : d.strokes, players, level, name, goal: d.goal || t.split(/[:.]/).slice(1).join('.').trim().slice(0, 90) })
  }
  const speech = useSpeech((t) => describe(desc ? `${desc} ${t}` : t))
  const toggle = (s: SkillId) => set({ strokes: d.strokes.includes(s) ? d.strokes.filter((x) => x !== s) : [...d.strokes, s] })
  if (id && id !== 'new' && !existing) return <Navigate to="/app/drills" replace />

  return (
    <Screen back eyebrow={existing ? 'Edit drill' : 'New drill'} title={d.name || 'New drill'}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!d.name.trim()) return
          store.saveDrill({ ...d, name: d.name.trim() })
          nav('/app/drills', { replace: true })
        }}
      >
        {!existing && (
          <div className="field">
            <span className="field-label">Describe it once</span>
            <div className="note">
              <textarea
                rows={3}
                value={desc + (speech.interim ? ' ' + speech.interim : '')}
                onChange={(e) => describe(e.target.value)}
                placeholder="The X drill: four players, two at the net, two at the back, crosscourt volleys, for intermediate."
              />
            </div>
            {speechSupported && (
              <button type="button" className={`pill-btn ${speech.listening ? 'pill-btn--rec' : ''}`} onClick={() => (speech.listening ? speech.stop() : speech.start(localStorage.getItem('pa-lang') ?? 'en-GB'))}>
                <Mic /> {speech.listening ? 'Stop' : 'Say it'}
              </button>
            )}
          </div>
        )}
        <label className="field">
          <span className="field-label">Name</span>
          <input className="input" value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. The X drill" />
        </label>
        <label className="field">
          <span className="field-label">Goal</span>
          <input className="input" value={d.goal} onChange={(e) => set({ goal: e.target.value })} placeholder="e.g. Crosscourt volleys under pressure" />
        </label>
        <div className="field">
          <span className="field-label">Strokes</span>
          <div className="chips">
            {SKILLS.map((s) => (
              <button type="button" key={s.id} className={`chip ${d.strokes.includes(s.id) ? 'is-on' : ''}`} onClick={() => toggle(s.id)}>
                {s.en}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">Players, balls and level</span>
          <div className="chips">
            {[1, 2, 3, 4].map((n) => (
              <button type="button" key={n} className={`chip ${d.players === n ? 'is-on' : ''}`} onClick={() => set({ players: n })}>
                {n} player{n > 1 ? 's' : ''}
              </button>
            ))}
          </div>
          <div className="chips">
            {['Basket', 'Live'].map((b) => (
              <button type="button" key={b} className={`chip ${d.balls === b ? 'is-on' : ''}`} onClick={() => set({ balls: b })}>
                {b} balls
              </button>
            ))}
            <button type="button" className={`chip ${d.warmup ? 'is-on' : ''}`} onClick={() => set({ warmup: !d.warmup })}>
              Warm-up drill
            </button>
          </div>
          <div className="chips">
            {LEVELS.map((l) => (
              <button type="button" key={l} className={`chip ${d.level === l ? 'is-on' : ''}`} onClick={() => set({ level: l })}>
                {l === 'All' ? 'All levels' : l}
              </button>
            ))}
          </div>
        </div>
        <button className="big-btn" type="submit" disabled={!d.name.trim() || !d.strokes.length}>
          Save drill
        </button>
        {existing && (
          <button
            type="button"
            className="link-btn link-btn--danger"
            onClick={() => {
              if (!sure) return setSure(true)
              store.deleteDrill(d.id)
              nav('/app/drills', { replace: true })
            }}
          >
            {sure ? 'Tap again to delete' : 'Delete this drill'}
          </button>
        )}
      </form>
    </Screen>
  )
}
