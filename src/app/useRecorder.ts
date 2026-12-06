import { useCallback, useEffect, useRef, useState } from 'react'

/*
 * Hold-to-talk. Uses the microphone when the browser allows it, only to draw the live level:
 * the audio itself is thrown away, because transcription arrives with the backend.
 * Without a microphone it still animates, so the demo works anywhere.
 */
export function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [level, setLevel] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const stream = useRef<MediaStream | null>(null)
  const ctx = useRef<AudioContext | null>(null)
  const raf = useRef(0)
  const started = useRef(0)

  const stopAll = () => {
    cancelAnimationFrame(raf.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    ctx.current?.close().catch(() => {})
    ctx.current = null
  }

  const start = useCallback(async () => {
    setRecording(true)
    setSeconds(0)
    started.current = performance.now()
    let analyser: AnalyserNode | null = null
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = s
      ctx.current = new AudioContext()
      analyser = ctx.current.createAnalyser()
      analyser.fftSize = 512
      ctx.current.createMediaStreamSource(s).connect(analyser)
    } catch {
      analyser = null // no mic: simulated level
    }
    const buf = new Uint8Array(256)
    const tick = () => {
      const t = performance.now() - started.current
      setSeconds(Math.floor(t / 1000))
      if (analyser) {
        analyser.getByteTimeDomainData(buf)
        let sum = 0
        for (const v of buf) sum += (v - 128) ** 2
        setLevel(Math.min(1, Math.sqrt(sum / buf.length) / 40))
      } else {
        setLevel(0.35 + 0.3 * Math.abs(Math.sin(t / 180)) * Math.abs(Math.sin(t / 530)))
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }, [])

  const stop = useCallback(() => {
    const ms = performance.now() - started.current
    stopAll()
    setRecording(false)
    setLevel(0)
    return ms
  }, [])

  useEffect(() => stopAll, [])

  return { recording, level, seconds, start, stop }
}
