import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '../shared/icons'
import { EXAMPLE_NOTES } from './data'

/*
 * Five example voice notes. Picking one plays it aloud with the browser's voice, and the words
 * appear in the note as they are spoken, like a real dictation. With sound off, or with no voice
 * for that language, the text still types in.
 */

function voiceFor(lang: string) {
  const vs = window.speechSynthesis?.getVoices() ?? []
  const base = lang.split('-')[0]
  return vs.find((v) => v.lang === lang) ?? vs.find((v) => v.lang.startsWith(base)) ?? (base === 'ar' ? vs.find((v) => v.lang.startsWith('en')) : undefined)
}

export function ExampleNotes({ onText, onPick }: { onText: (t: string) => void; onPick: (i: number) => void }) {
  const [playing, setPlaying] = useState<number | null>(null)
  const timer = useRef(0)

  const stop = () => {
    window.speechSynthesis?.cancel()
    clearInterval(timer.current)
    setPlaying(null)
  }
  useEffect(() => stop, [])

  const play = (i: number) => {
    stop()
    onPick(i)
    const ex = EXAMPLE_NOTES[i]
    const full = ex.text
    setPlaying(i)
    onText('')
    let shown = 0
    const show = (n: number) => {
      shown = Math.max(shown, Math.min(full.length, n))
      onText(full.slice(0, shown))
    }
    // Arabizi read by a French or English voice sounds wrong, so Lebanese notes are typed silently
    // unless the device has an Arabic voice.
    const v = voiceFor(ex.lang)
    const canSpeak = 'speechSynthesis' in window && !!v && !(ex.lang === 'ar-LB' && !v.lang.startsWith('ar'))
    // Steady typing, about the speed of speech; the voice's word events pull it forward.
    timer.current = window.setInterval(() => {
      show(shown + 2)
      if (shown >= full.length) {
        clearInterval(timer.current)
        if (!canSpeak) setPlaying(null)
      }
    }, 70)
    if (canSpeak) {
      const u = new SpeechSynthesisUtterance(full)
      u.voice = v!
      u.lang = v!.lang
      u.rate = 1.02
      u.onboundary = (e) => show(e.charIndex + (e.charLength || 0))
      u.onend = () => {
        show(full.length)
        clearInterval(timer.current)
        setPlaying(null)
      }
      window.speechSynthesis.speak(u)
    }
  }

  return (
    <section className="examples" aria-label="Example voice notes">
      <p className="field-label">Or play an example voice note</p>
      <ul className="ex-list">
        {EXAMPLE_NOTES.map((e, i) => (
          <li key={e.label}>
            <button className={`ex ${playing === i ? 'is-on' : ''}`} onClick={() => (playing === i ? stop() : play(i))}>
              <span className="ex__play">{playing === i ? <Pause /> : <Play />}</span>
              <span className="ex__main">
                <b>{e.who}</b>
                <small>{e.label}</small>
              </span>
              <span className="ex__wave" aria-hidden="true">
                {Array.from({ length: 12 }, (_, k) => (
                  <i key={k} style={{ height: `${30 + ((k * 37 + i * 11) % 70)}%`, animationDelay: `${k * 60}ms` }} />
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
