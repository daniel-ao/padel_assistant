import { useCallback, useEffect, useRef, useState } from 'react'

// Voice dictation with the browser's own speech recognition (Chrome, Edge, Safari), like the
// dental assistant. Lebanese Arabic uses ar-LB. What is heard is added to the note, which stays
// editable. Where the browser has no speech recognition, the coach types instead.

type Rec = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}

const Ctor = (typeof window !== 'undefined' && ((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition)) as
  | (new () => Rec)
  | undefined

export const speechSupported = !!Ctor

export function useSpeech(onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<Rec | null>(null)
  const want = useRef(false)
  const cb = useRef(onFinal)
  cb.current = onFinal

  const stop = useCallback(() => {
    want.current = false
    rec.current?.stop()
    setListening(false)
    setInterim('')
  }, [])

  const start = useCallback((lang: string) => {
    if (!Ctor) return
    setError(null)
    const r = new Ctor()
    r.lang = lang
    r.continuous = true
    r.interimResults = true
    r.onresult = (e) => {
      let live = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) cb.current(res[0].transcript.trim())
        else live += res[0].transcript
      }
      setInterim(live)
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setError('The microphone is blocked. Allow it in the browser, or type the note.')
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setError('Voice stopped. Tap the button to go on, or type.')
      want.current = false
    }
    // Browsers stop after a pause: start again until the coach taps stop.
    r.onend = () => {
      if (want.current) {
        try {
          r.start()
          return
        } catch {
          /* fall through */
        }
      }
      setListening(false)
      setInterim('')
    }
    rec.current = r
    want.current = true
    try {
      r.start()
      setListening(true)
    } catch {
      setError('Voice could not start. Type the note instead.')
    }
  }, [])

  useEffect(() => () => {
    want.current = false
    rec.current?.stop()
  }, [])

  return { listening, interim, error, start, stop }
}
