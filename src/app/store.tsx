import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  exampleData,
  levelStart,
  starterDrills,
  uid,
  type Drill,
  type Group,
  type SessionEntry,
  type SkillId,
  type Trainee,
  type WeakPoint,
} from './data'

// Everything the coach adds is kept in this browser (localStorage). Nothing is sent anywhere.

export type Card = {
  id: string
  transcript: string
  target: { kind: 'trainee' | 'group'; id: string } | null
  newName?: string // a name the note gave that is not a player yet
  minutes: number
  worked: SkillId[]
  strengths: SkillId[]
  weak: WeakPoint[]
  next?: SkillId
  mood?: string
  injury?: string
}

type State = { trainees: Trainee[]; groups: Group[]; drills: Drill[] }
const EMPTY: State = { trainees: [], groups: [], drills: [] }
const KEY = 'padel-assistant-v2'

export type ConfirmResult = { packs: { id: string; before: number; after: number }[]; entryId: string }

type Store = State & {
  draft: Card | null
  setDraft: (c: Card | null) => void
  saveTrainee: (t: Trainee) => void
  deleteTrainee: (id: string) => void
  saveGroup: (g: Group) => void
  deleteGroup: (id: string) => void
  saveDrill: (d: Drill) => void
  deleteDrill: (id: string) => void
  confirm: (c: Card) => ConfirmResult
  undo: (c: Card, r: ConfirmResult) => void
  renewPack: (id: string, lessons: number) => void
  loadExamples: () => void
  addStarterDrills: () => void
  eraseAll: () => void
}

const Ctx = createContext<Store | null>(null)

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      // Lebanese was taken out for now: older saved players and groups fall back to English.
      const fix = <T extends { lang: string }>(x: T) => {
        const { script: _drop, ...rest } = x as T & { script?: unknown }
        return { ...rest, lang: x.lang === 'fr' ? 'fr' : 'en' } as T
      }
      const st = { ...EMPTY, ...JSON.parse(raw) } as State
      return { ...st, trainees: st.trainees.map(fix), groups: st.groups.map(fix) }
    }
  } catch {
    /* storage blocked: start empty */
  }
  return EMPTY
}

export function newTrainee(name = ''): Trainee {
  return {
    id: uid(),
    name,
    gender: 'm',
    levelLabel: 'Intermediate',
    rating: 2.5,
    lang: 'en',
    isMinor: false,
    goal: '',
    pack: { type: '10', total: 10, left: 10 },
    skills: {},
    history: [],
  }
}

const clamp = (n: number) => Math.round(Math.min(5, Math.max(1, n)) * 4) / 4

function applySession(t: Trainee, c: Card, entry: SessionEntry, groupMode: boolean): Trainee {
  const skills = structuredClone(t.skills)
  const base = levelStart[t.levelLabel]
  const touch = (s: SkillId) => (skills[s] ??= { start: base, now: base })
  // In a group, a weak point naming a player belongs to that player only.
  const mine = c.weak.filter((w) => !groupMode || !w.playerId || w.playerId === t.id)
  for (const s of c.worked) touch(s)
  // A single note moves a score by at most half a point (PRD F3).
  for (const s of c.strengths) touch(s).now = clamp(touch(s).now + 0.5)
  for (const w of mine) if (w.skill) touch(w.skill).now = clamp(touch(w.skill).now - 0.25)
  const counts = t.pack.type !== 'term'
  return {
    ...t,
    skills,
    history: [{ ...entry, weak: mine }, ...t.history],
    pack: counts ? { ...t.pack, left: Math.max(0, t.pack.left - 1) } : t.pack,
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  const [draft, setDraftState] = useState<Card | null>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY + '-draft') ?? 'null')
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const setDraft = useCallback((c: Card | null) => {
    setDraftState(c)
    try {
      if (c) sessionStorage.setItem(KEY + '-draft', JSON.stringify(c))
      else sessionStorage.removeItem(KEY + '-draft')
    } catch {
      /* ignore */
    }
  }, [])

  const store = useMemo<Store>(() => {
    const upsert = <T extends { id: string }>(list: T[], x: T) => (list.some((y) => y.id === x.id) ? list.map((y) => (y.id === x.id ? x : y)) : [x, ...list])
    return {
      ...state,
      draft,
      setDraft,
      saveTrainee: (t) => setState((s) => ({ ...s, trainees: upsert(s.trainees, t) })),
      deleteTrainee: (id) =>
        setState((s) => ({
          ...s,
          trainees: s.trainees.filter((t) => t.id !== id),
          groups: s.groups.map((g) => ({ ...g, memberIds: g.memberIds.filter((m) => m !== id) })),
        })),
      saveGroup: (g) => setState((s) => ({ ...s, groups: upsert(s.groups, g) })),
      deleteGroup: (id) => setState((s) => ({ ...s, groups: s.groups.filter((g) => g.id !== id) })),
      saveDrill: (d) => setState((s) => ({ ...s, drills: upsert(s.drills, d) })),
      deleteDrill: (id) => setState((s) => ({ ...s, drills: s.drills.filter((d) => d.id !== id) })),
      confirm: (c) => {
        if (!c.target) throw new Error('confirm without a player')
        const target = c.target
        const entry: SessionEntry = {
          id: uid(),
          date: new Date().toISOString(),
          minutes: c.minutes,
          worked: c.worked,
          strengths: c.strengths,
          weak: c.weak,
          next: c.next,
          mood: c.mood,
          injury: c.injury,
          transcript: c.transcript,
          groupId: target.kind === 'group' ? target.id : undefined,
        }
        const group = target.kind === 'group' ? state.groups.find((g) => g.id === target.id) : undefined
        const ids = group ? group.memberIds : [target.id]
        const packs = state.trainees.filter((t) => ids.includes(t.id) && t.pack.type !== 'term').map((t) => ({ id: t.id, before: t.pack.left, after: Math.max(0, t.pack.left - 1) }))
        setState((s) => ({
          ...s,
          trainees: s.trainees.map((t) => (ids.includes(t.id) ? applySession(t, c, entry, !!group) : t)),
          groups: group ? s.groups.map((g) => (g.id === group.id ? { ...g, history: [entry, ...g.history] } : g)) : s.groups,
        }))
        return { packs, entryId: entry.id }
      },
      undo: (c, r) => {
        const target = c.target!
        const group = target.kind === 'group' ? state.groups.find((g) => g.id === target.id) : undefined
        const ids = group ? group.memberIds : [target.id]
        setState((s) => ({
          ...s,
          trainees: s.trainees.map((t) => {
            if (!ids.includes(t.id)) return t
            const p = r.packs.find((x) => x.id === t.id)
            return { ...t, history: t.history.filter((h) => h.id !== r.entryId), pack: p ? { ...t.pack, left: p.before } : t.pack }
          }),
          groups: s.groups.map((g) => ({ ...g, history: g.history.filter((h) => h.id !== r.entryId) })),
        }))
      },
      renewPack: (id, lessons) =>
        setState((s) => ({ ...s, trainees: s.trainees.map((t) => (t.id === id ? { ...t, pack: { type: lessons === 1 ? 'single' : '10', total: lessons, left: lessons } } : t)) })),
      loadExamples: () =>
        setState((s) => {
          const ex = exampleData()
          return {
            trainees: [...s.trainees.filter((t) => !t.id.startsWith('ex-')), ...ex.trainees],
            groups: [...s.groups.filter((g) => !g.id.startsWith('ex-')), ...ex.groups],
            drills: s.drills.length ? s.drills : ex.drills,
          }
        }),
      addStarterDrills: () => setState((s) => ({ ...s, drills: [...s.drills, ...starterDrills().filter((d) => !s.drills.some((x) => x.name === d.name))] })),
      eraseAll: () => {
        setState(EMPTY)
        setDraft(null)
        try {
          localStorage.removeItem(KEY)
          localStorage.removeItem('padel-assistant-demo-v1')
        } catch {
          /* ignore */
        }
      },
    }
  }, [state, draft, setDraft])

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
