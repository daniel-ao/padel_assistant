import { useState } from 'react'
import { Screen, Toast, useToast } from './AppShell'
import { speechSupported } from './speech'
import { useStore } from './store'

export function SettingsScreen() {
  const store = useStore()
  const [coach, setCoach] = useState(() => localStorage.getItem('pa-coach') ?? 'Jad')
  const [sure, setSure] = useState(false)
  const [toast, setToast] = useToast()
  return (
    <Screen back eyebrow="Settings" title="Your space">
      <label className="field">
        <span className="field-label">Coach name, printed on the plan PDF</span>
        <input
          className="input"
          value={coach}
          onChange={(e) => {
            setCoach(e.target.value)
            localStorage.setItem('pa-coach', e.target.value)
          }}
        />
      </label>

      <section className="panel">
        <h2>Examples</h2>
        <p className="panel__p">Adds 7 example players, one group and 12 drills. Your own players stay.</p>
        <div className="pack-actions">
          <button className="pill-btn pill-btn--sm" onClick={() => { store.loadExamples(); setToast('Examples loaded') }}>
            Load examples
          </button>
          <button className="pill-btn pill-btn--sm" onClick={() => { store.addStarterDrills(); setToast('Starter drills added') }}>
            Add starter drills
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Start over</h2>
        <p className="panel__p">
          {store.trainees.length} players, {store.groups.length} groups and {store.drills.length} drills are saved in this browser only. Nothing is sent anywhere.
        </p>
        <button
          className={`pill-btn pill-btn--sm ${sure ? 'pill-btn--danger' : ''}`}
          onClick={() => {
            if (!sure) return setSure(true)
            store.eraseAll()
            setSure(false)
            setToast('Everything was erased')
          }}
        >
          {sure ? 'Tap again to erase everything' : 'Erase everything'}
        </button>
      </section>

      <section className="panel">
        <h2>Voice</h2>
        <p className="panel__p">
          {speechSupported
            ? 'Voice dictation uses this browser’s speech recognition (Lebanese Arabic, French, English). Pick the language you mostly speak; mixed sentences are fine, and you can fix the text before reading it.'
            : 'This browser has no voice dictation. Chrome, Edge or Safari have it. You can always type.'}
        </p>
      </section>
      <Toast text={toast} />
    </Screen>
  )
}
