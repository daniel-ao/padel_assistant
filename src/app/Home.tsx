import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mic, Wifi } from '../shared/icons'
import { SAMPLE_NOTES, skillName } from './data'
import { Screen, Toast, useToast } from './AppShell'
import { useOnline, useStore } from './store'
import { useRecorder } from './useRecorder'

const nextSample = () => {
  const i = Number(sessionStorage.getItem('pa-sample') ?? '0')
  sessionStorage.setItem('pa-sample', String((i + 1) % SAMPLE_NOTES.length))
  return SAMPLE_NOTES[i]
}

export function HomeScreen() {
  const store = useStore()
  const online = useOnline()
  const nav = useNavigate()
  const rec = useRecorder()
  const [phase, setPhase] = useState<'idle' | 'structuring'>('idle')
  const [toast, setToast] = useToast()
  const group = store.trainees.find((t) => t.id === 'groupb')!
  const last = [...store.trainees].filter((t) => t.history[0]).sort((a, b) => b.history[0].date.localeCompare(a.history[0].date))[0]

  const release = () => {
    if (!rec.recording) return
    const ms = rec.stop()
    if (ms < 600) {
      setToast('Hold the button while you talk')
      return
    }
    const note = nextSample()
    const p = { ...note, id: crypto.randomUUID(), recordedAt: new Date().toISOString(), offline: !online }
    if (!online) {
      store.enqueue(p)
      setToast('Saved on the phone. It will be processed when the network is back.')
      return
    }
    setPhase('structuring')
    setTimeout(() => {
      store.setPending(p)
      nav('/app/confirm')
    }, 1400)
  }

  // Back online: process the oldest queued note.
  useEffect(() => {
    if (online && store.queue.length && !store.pending && phase === 'idle') {
      setToast(`${store.queue.length} queued note${store.queue.length > 1 ? 's' : ''} ready to confirm`)
    }
  }, [online]) // only when the network comes back

  const openQueued = () => {
    const p = store.dequeue()
    if (!p) return
    store.setPending(p)
    nav('/app/confirm')
  }

  const scale = 1 + rec.level * 0.25

  return (
    <Screen
      action={
        <span className={`net ${online ? '' : 'net--off'}`} title={online ? 'Online' : 'Offline'}>
          <Wifi off={!online} />
          {store.queue.length > 0 && <b>{store.queue.length}</b>}
        </span>
      }
    >
      <Link to="/app/plan" className="next-card">
        <span className="next-card__eyebrow">Next session · 19:00</span>
        <span className="next-card__title">{group.name} · 4 players</span>
        <span className="next-card__sub">Court 3 · {group.goal}</span>
        <span className="next-card__cta">Plan ready</span>
      </Link>

      <div className={`rec ${rec.recording ? 'rec--on' : ''} ${phase === 'structuring' ? 'rec--busy' : ''}`}>
        <span className="rec__ring" style={{ transform: `scale(${scale * 1.15})` }} />
        <span className="rec__ring rec__ring--2" style={{ transform: `scale(${scale * 1.35})` }} />
        <button
          type="button"
          className="rec__btn"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            if (phase === 'idle') rec.start()
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !rec.recording && phase === 'idle') rec.start()
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') release()
          }}
          aria-label="Hold to talk"
        >
          {phase === 'structuring' ? (
            <span className="rec__spinner" />
          ) : rec.recording ? (
            <span className="rec__bars" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} style={{ height: `${20 + rec.level * 80 * [0.6, 0.9, 1, 0.8, 0.5][i]}%` }} />
              ))}
            </span>
          ) : (
            <Mic />
          )}
        </button>
      </div>
      <p className="rec__label">
        {phase === 'structuring' ? 'Structuring your note…' : rec.recording ? `Listening · 0:${String(rec.seconds).padStart(2, '0')}` : 'Hold to talk'}
      </p>
      <p className="rec__hint">Lebanese Arabic, French or English. Mix them freely.</p>

      {store.queue.length > 0 && online && (
        <button className="row row--warn" onClick={openQueued}>
          <span>
            <b>{store.queue.length} note{store.queue.length > 1 ? 's' : ''} recorded offline</b>
            <small>Tap to confirm the oldest</small>
          </span>
          <span className="row__go">→</span>
        </button>
      )}

      {last && (
        <Link to={`/app/t/${last.id}`} className="row">
          <span>
            <small>Last debrief</small>
            <b>{last.name}</b>
            <small>
              {last.history[0].worked.map(skillName).join(', ')} · next: {skillName(last.history[0].next)}
            </small>
          </span>
          <span className="row__go">→</span>
        </Link>
      )}

      <button className="link-btn" onClick={store.reset}>
        Reset demo data
      </button>
      <Toast text={toast} />
    </Screen>
  )
}
