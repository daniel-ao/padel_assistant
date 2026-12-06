import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { TRAINEES, type Note, type SessionEntry, type Trainee } from './data'

// The demo keeps everything on the phone (localStorage). The backend replaces this later.

type Pending = Note & { id: string; recordedAt: string; offline: boolean }

type Store = {
  trainees: Trainee[]
  pending: Pending | null
  queue: Pending[]
  setPending: (p: Pending | null) => void
  enqueue: (p: Pending) => void
  dequeue: () => Pending | undefined
  confirm: (p: Pending) => { packBefore: number; packAfter: number }
  undoLast: (traineeId: string) => void
  setSkill: (traineeId: string, skill: string, value: number) => void
  reset: () => void
}

const KEY = 'padel-assistant-demo-v1'
const Ctx = createContext<Store | null>(null)

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x))

export function StoreProvider({ children }: { children: ReactNode }) {
  const [trainees, setTrainees] = useState<Trainee[]>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return JSON.parse(raw).trainees
    } catch {
      /* first visit */
    }
    return clone(TRAINEES)
  })
  const [queue, setQueue] = useState<Pending[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}').queue ?? []
    } catch {
      return []
    }
  })
  const [pending, setPending] = useState<Pending | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ trainees, queue }))
  }, [trainees, queue])

  const store = useMemo<Store>(
    () => ({
      trainees,
      pending,
      queue,
      setPending,
      enqueue: (p) => setQueue((q) => [...q, p]),
      dequeue: () => {
        const first = queue[0]
        setQueue((q) => q.slice(1))
        return first
      },
      confirm: (p) => {
        const t = trainees.find((x) => x.id === p.traineeId)!
        const packBefore = t.pack.left
        const counts = t.pack.type !== 'term'
        const packAfter = counts ? Math.max(0, packBefore - 1) : packBefore
        const entry: SessionEntry = {
          id: p.id,
          date: p.recordedAt,
          minutes: p.minutes,
          worked: p.worked,
          strengths: p.strengths,
          weak: p.weak,
          weakSkills: p.weakSkills,
          next: p.next,
          mood: p.mood,
          injury: p.injury,
        }
        setTrainees((all) =>
          all.map((x) => {
            if (x.id !== t.id) return x
            const skills = clone(x.skills)
            // A single note moves a score by at most half a point (PRD F3, proposal).
            for (const s of p.strengths) if (skills[s]) skills[s]!.now = Math.min(5, skills[s]!.now + 0.5)
            for (const s of p.worked) if (skills[s] && !p.strengths.includes(s)) skills[s]!.now = Math.min(5, skills[s]!.now + 0.25)
            return { ...x, skills, history: [entry, ...x.history], pack: { ...x.pack, left: packAfter } }
          }),
        )
        return { packBefore, packAfter }
      },
      undoLast: (id) =>
        setTrainees((all) =>
          all.map((x) =>
            x.id !== id
              ? x
              : { ...x, history: x.history.slice(1), pack: { ...x.pack, left: x.pack.type === 'term' ? 0 : Math.min(x.pack.total, x.pack.left + 1) } },
          ),
        ),
      setSkill: (id, skill, value) =>
        setTrainees((all) =>
          all.map((x) => (x.id !== id ? x : { ...x, skills: { ...x.skills, [skill]: { ...(x.skills as Record<string, { start: number; now: number }>)[skill], now: value } } })),
        ),
      reset: () => {
        setTrainees(clone(TRAINEES))
        setQueue([])
        setPending(null)
      },
    }),
    [trainees, pending, queue],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}

export function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}
