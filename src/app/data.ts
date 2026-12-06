// Demo data for v1. Everything here stands in for what the backend will store (PRD §07).
// Names are invented. The voice notes are sample transcripts in the mix of languages Jad speaks.

export type SkillId =
  | 'forehand'
  | 'backhand'
  | 'fhVolley'
  | 'bhVolley'
  | 'bandeja'
  | 'vibora'
  | 'smash'
  | 'wallExits'
  | 'serve'
  | 'chiquita'
  | 'lob'
  | 'footwork'

export const SKILLS: { id: SkillId; en: string; fr: string }[] = [
  { id: 'forehand', en: 'Forehand', fr: 'Coup droit' },
  { id: 'backhand', en: 'Backhand', fr: 'Revers' },
  { id: 'fhVolley', en: 'Fh volley', fr: 'Volée cd' },
  { id: 'bhVolley', en: 'Bh volley', fr: 'Volée revers' },
  { id: 'bandeja', en: 'Bandeja', fr: 'Bandeja' },
  { id: 'vibora', en: 'Víbora', fr: 'Víbora' },
  { id: 'smash', en: 'Smash', fr: 'Smash' },
  { id: 'wallExits', en: 'Wall exits', fr: 'Sorties de vitre' },
  { id: 'serve', en: 'Serve', fr: 'Service' },
  { id: 'chiquita', en: 'Chiquita', fr: 'Chiquita' },
  { id: 'lob', en: 'Lob', fr: 'Lob' },
  { id: 'footwork', en: 'Footwork', fr: 'Déplacements' },
]
export const skillName = (id: SkillId) => SKILLS.find((s) => s.id === id)?.en ?? id

export type Lang = 'en' | 'fr' | 'lb'
export type Script = 'latin' | 'arabizi' | 'arabic'
export type Gender = 'f' | 'm'

export type SessionEntry = {
  id: string
  date: string // ISO
  minutes: number
  worked: SkillId[]
  strengths: SkillId[]
  weak: string[]
  weakSkills: SkillId[]
  next: SkillId
  mood?: string
  injury?: string
}

export type Trainee = {
  id: string
  name: string
  gender: Gender
  levelLabel: 'Beginner' | 'Intermediate' | 'Advanced'
  rating: number
  lang: Lang
  script: Script
  isMinor: boolean
  parent?: string
  parentGender?: Gender
  goal: string
  pack: { type: '10' | 'single' | 'term'; total: number; left: number }
  skills: Partial<Record<SkillId, { start: number; now: number }>>
  history: SessionEntry[]
  groupOf?: string[] // for a group "trainee": the names of its players
}

const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString()

export const TRAINEES: Trainee[] = [
  {
    id: 'sophie',
    name: 'Sophie Martin',
    gender: 'f',
    levelLabel: 'Intermediate',
    rating: 3.0,
    lang: 'fr',
    script: 'latin',
    isMinor: false,
    goal: 'Win at the net in her club league',
    pack: { type: '10', total: 10, left: 6 },
    skills: {
      forehand: { start: 3, now: 4 },
      backhand: { start: 2.5, now: 3 },
      fhVolley: { start: 2.5, now: 3 },
      bhVolley: { start: 1.5, now: 2 },
      bandeja: { start: 2, now: 3 },
      wallExits: { start: 1, now: 1.5 },
      footwork: { start: 1.5, now: 2 },
      serve: { start: 2.5, now: 3 },
    },
    history: [
      { id: 's1', date: daysAgo(14), minutes: 60, worked: ['bandeja'], strengths: ['forehand'], weak: ['Backhand volley late'], weakSkills: ['bhVolley'], next: 'wallExits', mood: 'Motivated' },
      { id: 's0', date: daysAgo(28), minutes: 60, worked: ['fhVolley', 'bhVolley'], strengths: ['serve'], weak: ['Grip too tight on volleys'], weakSkills: ['bhVolley'], next: 'bandeja' },
    ],
  },
  {
    id: 'karim',
    name: 'Karim Haddad',
    gender: 'm',
    levelLabel: 'Advanced',
    rating: 4.5,
    lang: 'lb',
    script: 'arabizi',
    isMinor: false,
    goal: 'P250 tournament in March',
    pack: { type: '10', total: 10, left: 2 },
    skills: {
      forehand: { start: 4, now: 4.5 },
      backhand: { start: 3.5, now: 4 },
      bandeja: { start: 3.5, now: 4 },
      vibora: { start: 2.5, now: 3 },
      smash: { start: 3, now: 3.5 },
      wallExits: { start: 3, now: 3.5 },
      chiquita: { start: 2, now: 2.5 },
      footwork: { start: 3.5, now: 4 },
    },
    history: [
      { id: 'k1', date: daysAgo(5), minutes: 90, worked: ['vibora', 'smash'], strengths: ['bandeja'], weak: ['Víbora too flat'], weakSkills: ['vibora'], next: 'chiquita', mood: 'Tired, long work week' },
    ],
  },
  {
    id: 'maya',
    name: 'Maya Khoury',
    gender: 'f',
    levelLabel: 'Beginner',
    rating: 1.5,
    lang: 'lb',
    script: 'arabic',
    isMinor: true,
    parent: 'Rania Khoury',
    parentGender: 'f',
    goal: 'Enjoy it, rally with her friends',
    pack: { type: '10', total: 10, left: 8 },
    skills: {
      forehand: { start: 1.5, now: 2 },
      backhand: { start: 1, now: 1.5 },
      serve: { start: 1, now: 1.5 },
      footwork: { start: 1.5, now: 2 },
    },
    history: [
      { id: 'm1', date: daysAgo(7), minutes: 60, worked: ['forehand', 'serve'], strengths: ['forehand'], weak: ['Stands still after hitting'], weakSkills: ['footwork'], next: 'backhand', mood: 'Happy' },
    ],
  },
  {
    id: 'groupb',
    name: 'Group B',
    gender: 'm',
    levelLabel: 'Intermediate',
    rating: 2.5,
    lang: 'lb',
    script: 'arabizi',
    isMinor: false,
    goal: 'Transitions to the net',
    pack: { type: 'term', total: 0, left: 0 },
    groupOf: ['Paul', 'Nour', 'Elie', 'Tarek'],
    skills: {
      fhVolley: { start: 2, now: 2.5 },
      bhVolley: { start: 2, now: 2 },
      lob: { start: 2, now: 2.5 },
      footwork: { start: 2, now: 2.5 },
      serve: { start: 2.5, now: 2.5 },
    },
    history: [
      { id: 'g1', date: daysAgo(7), minutes: 90, worked: ['lob', 'fhVolley'], strengths: ['lob'], weak: ['Late split step at the net'], weakSkills: ['bhVolley'], next: 'serve' },
    ],
  },
]

export type Drill = {
  id: string
  name: string
  goal: string
  players: number
  balls: string
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All'
  strokes: SkillId[]
  warmup?: boolean
}

export const DRILLS: Drill[] = [
  { id: 'd1', name: 'Net warm-up, short volleys', goal: 'Hands and eyes awake', players: 2, balls: 'Basket', level: 'All', strokes: ['fhVolley', 'bhVolley'], warmup: true },
  { id: 'd2', name: 'Split-step ladder', goal: 'Split step before every volley', players: 1, balls: 'Basket', level: 'Intermediate', strokes: ['bhVolley', 'fhVolley', 'footwork'] },
  { id: 'd3', name: 'Back-glass exits', goal: 'Read the bounce, exit off the back glass', players: 1, balls: 'Basket', level: 'Intermediate', strokes: ['wallExits'] },
  { id: 'd4', name: 'Serve and take the net', goal: 'First step in after the serve', players: 2, balls: 'Live', level: 'All', strokes: ['serve', 'footwork'] },
  { id: 'd5', name: 'The X drill', goal: 'Crosscourt volleys, two at the net, two at the back', players: 4, balls: 'Live', level: 'Intermediate', strokes: ['fhVolley', 'bhVolley', 'lob'] },
  { id: 'd6', name: 'Bandeja to the corner', goal: 'Contact in front, finish towards the net', players: 1, balls: 'Basket', level: 'Intermediate', strokes: ['bandeja'] },
  { id: 'd7', name: 'Víbora cut', goal: 'Side spin, ball dies on the side glass', players: 1, balls: 'Basket', level: 'Advanced', strokes: ['vibora', 'smash'] },
  { id: 'd8', name: 'Chiquita at the feet', goal: 'Soft and low to the net players', players: 2, balls: 'Live', level: 'Advanced', strokes: ['chiquita'] },
  { id: 'd9', name: 'Lob and recover', goal: 'Lob deep, then retake the net', players: 4, balls: 'Live', level: 'All', strokes: ['lob', 'footwork'] },
  { id: 'd10', name: 'Mini-rally, forehand only', goal: 'Rhythm and contact point', players: 2, balls: 'Live', level: 'Beginner', strokes: ['forehand', 'footwork'], warmup: true },
  { id: 'd11', name: 'Backhand mirror', goal: 'Shoulder turn on the backhand', players: 1, balls: 'Basket', level: 'Beginner', strokes: ['backhand'] },
]

// ---------- Sample voice notes for the demo recorder ----------

export type Note = {
  traineeId: string
  transcript: string
  minutes: number
  worked: SkillId[]
  strengths: SkillId[]
  weak: string[]
  weakSkills: SkillId[]
  next: SkillId
  mood?: string
  injury?: string
  unsure?: ('mood' | 'next')[]
}

export const SAMPLE_NOTES: Note[] = [
  {
    traineeId: 'sophie',
    transcript:
      'Sophie Martin. Intermediate. Today we worked on the bandeja. Her forehand is good, her backhand volley is late, she doesn’t move her feet after the serve. Next time, wall exits.',
    minutes: 60,
    worked: ['bandeja'],
    strengths: ['forehand'],
    weak: ['Backhand volley late', 'No footwork after serve'],
    weakSkills: ['bhVolley', 'footwork'],
    next: 'wallExits',
  },
  {
    traineeId: 'karim',
    transcript:
      'Karim, 90 minutes. Ktir mni7 el bandeja lyom, bas el víbora ba3da flat, il faut couper plus. 3ando chway waja3 bel kou3 el yamin. El marra el jeye chiquita.',
    minutes: 90,
    worked: ['vibora', 'bandeja'],
    strengths: ['bandeja'],
    weak: ['Víbora still flat'],
    weakSkills: ['vibora'],
    next: 'chiquita',
    mood: 'Good energy',
    injury: 'Right elbow, slight pain',
    unsure: ['mood'],
  },
  {
    traineeId: 'groupb',
    transcript:
      'Group B. On a fait le X drill. Nour et Paul super au filet, Elie y2akhar el split step, Tarek lazem y3alle el lob. Next time serve and take the net.',
    minutes: 90,
    worked: ['fhVolley', 'bhVolley', 'lob'],
    strengths: ['fhVolley'],
    weak: ['Elie: late split step', 'Tarek: lob too short'],
    weakSkills: ['bhVolley', 'lob'],
    next: 'serve',
  },
]

// ---------- Messages in the trainee's language and register (F6) ----------

type Who = 'm' | 'f' | 'pl'
type Tip = { en: string; fr: string; lb: (w: Who) => string; ar: (w: Who) => string }

const g = (w: Who, m: string, f: string, pl: string) => (w === 'f' ? f : w === 'pl' ? pl : m)

const TIPS: Partial<Record<SkillId, Tip>> = {
  bhVolley: {
    en: 'split step before every volley',
    fr: 'split step avant chaque volée',
    lb: () => 'split step abel kel volley',
    ar: () => 'split step قبل كل volley',
  },
  fhVolley: {
    en: 'volley in front of you, short swing',
    fr: 'volée devant toi, geste court',
    lb: (w) => g(w, 'el volley 2eddemak, w ma t2awwel el darbe', 'el volley 2eddemik, w ma t2awle el darbe', 'el volley 2eddemkon, w ma t2awlo el darbe'),
    ar: (w) => g(w, 'الـ volley قدّامك، وما تطوّل الضربة', 'الـ volley قدّامِك، وما تطوّلي الضربة', 'الـ volley قدّامكن، وما تطوّلوا الضربة'),
  },
  footwork: {
    en: 'keep your feet moving after the serve',
    fr: 'continue à bouger tes pieds après le service',
    lb: (w) => g(w, '7arrek ejrayk ba3d el serve', '7arrke ejrayki ba3d el serve', '7arrko ejraykon ba3d el serve'),
    ar: (w) => g(w, 'حرّك إجريك بعد السيرف', 'حرّكي إجريكي بعد السيرف', 'حرّكوا إجريكن بعد السيرف'),
  },
  bandeja: {
    en: 'bandeja: hit the ball in front of you',
    fr: 'bandeja : frappe la balle devant toi',
    lb: (w) => g(w, 'bandeja: edrob el tabe 2eddemak', 'bandeja: edrbe el tabe 2eddemik', 'bandeja: edrbo el tabe 2eddemkon'),
    ar: (w) => g(w, 'bandeja: اضرب الطابة قدّامك', 'bandeja: اضربي الطابة قدّامِك', 'bandeja: اضربوا الطابة قدّامكن'),
  },
  vibora: {
    en: 'víbora: cut the side of the ball',
    fr: 'víbora : coupe la balle sur le côté',
    lb: (w) => g(w, 'víbora: 2oss el tabe 3al jamb', 'víbora: 2osse el tabe 3al jamb', 'víbora: 2osso el tabe 3al jamb'),
    ar: (w) => g(w, 'víbora: قصّ الطابة عالجنب', 'víbora: قصّي الطابة عالجنب', 'víbora: قصّوا الطابة عالجنب'),
  },
  lob: {
    en: 'lob higher and deeper, aim for the back glass',
    fr: 'lob plus haut et plus long, vise la vitre',
    lb: (w) => g(w, '3alle el lob aktar, w ba3to 3al back glass', '3alle el lob aktar, w ba3tih 3al back glass', '3allo el lob aktar, w ba3touh 3al back glass'),
    ar: (w) => g(w, 'علّي الـ lob أكتر، وبعتو عالـ back glass', 'علّي الـ lob أكتر، وبعتيه عالـ back glass', 'علّوا الـ lob أكتر، وبعتوه عالـ back glass'),
  },
}

const NEXT: Partial<Record<SkillId, { en: string; fr: string; lb: string; ar: string }>> = {
  wallExits: { en: 'back glass', fr: 'sorties de vitre', lb: 'back glass', ar: 'الـ back glass' },
  chiquita: { en: 'the chiquita', fr: 'la chiquita', lb: 'chiquita', ar: 'الـ chiquita' },
  serve: { en: 'serve and take the net', fr: 'service et montée au filet', lb: 'serve w tal3a 3al net', ar: 'سيرف وطلعة عالنت' },
  backhand: { en: 'backhand', fr: 'revers', lb: 'backhand', ar: 'الـ backhand' },
  bandeja: { en: 'bandeja', fr: 'bandeja', lb: 'bandeja', ar: 'الـ bandeja' },
}

export type MsgVariant = 'en' | 'fr' | 'arabizi' | 'arabic'

export function defaultVariant(t: Trainee): MsgVariant {
  if (t.lang === 'lb') return t.script === 'arabic' ? 'arabic' : 'arabizi'
  return t.lang
}

export function draftMessage(t: Trainee, n: Pick<Note, 'weakSkills' | 'next'>, v: MsgVariant): string {
  const who: Who = t.groupOf ? 'pl' : t.gender
  const tips = n.weakSkills.map((s) => TIPS[s]).filter(Boolean).slice(0, 2) as Tip[]
  const nx = NEXT[n.next] ?? { en: skillName(n.next), fr: skillName(n.next), lb: skillName(n.next), ar: skillName(n.next) }
  const first = t.name.split(' ')[0]
  const child = t.isMinor ? first : ''

  if (v === 'en') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.en}`)
    lines.push(`${lines.length + 1}. next time: ${nx.en}`)
    const head = t.isMinor ? `Hi ${t.parent?.split(' ')[0]}! Quick update on ${child}'s session today 🎾` : `Great session today${t.groupOf ? ', team' : ''}! 🎾`
    return `${head}\n${lines.join('\n')}\nHomework: 10 min of wall practice.\nVamos! 💪`
  }
  if (v === 'fr') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.fr}`)
    lines.push(`${lines.length + 1}. la prochaine fois : ${nx.fr}`)
    const head = t.isMinor ? `Bonjour ${t.parent?.split(' ')[0]} ! Petit point sur la séance de ${child} 🎾` : `Super séance aujourd’hui${t.groupOf ? ' l’équipe' : ''} ! 🎾`
    return `${head}\n${lines.join('\n')}\nDevoir : 10 min contre le mur.\nVamos ! 💪`
  }
  if (v === 'arabizi') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.lb(t.isMinor ? 'pl' : who)}`)
    lines.push(`${lines.length + 1}. el marra el jeye: ${nx.lb}`)
    const head = t.isMinor
      ? `Marhaba ${t.parent?.split(' ')[0]}! Hayda update 3an session ${child} lyom 🎾`
      : `${g(who, 'Ya3tik', 'Ya3tiki', 'Ya3tikon')} el 3afye 3al session! 🎾`
    return `${head}\n${lines.join('\n')}\nHomework: 10 min 3al 7eyt.\nYalla vamos! 💪`
  }
  const ar = ['١', '٢', '٣']
  const lines = tips.map((x, i) => `${ar[i]}. ${x.ar(t.isMinor ? 'pl' : who)}`)
  lines.push(`${ar[lines.length]}. المرة الجاية: ${nx.ar}`)
  const head = t.isMinor
    ? `مرحبا ${t.parent?.split(' ')[0]}! هيدا update عن سيشن ${child} اليوم 🎾`
    : `${g(who, 'يعطيك', 'يعطيكي', 'يعطيكن')} العافية عالسيشن! 🎾`
  return `${head}\n${lines.join('\n')}\nHomework: ١٠ دقايق عالحيط.\nيلّا vamos! 💪`
}

// ---------- Next-session plan (F4) ----------

export type Block = { minutes: number; drill?: Drill; focus: string; variations?: string[] }

const levelFits = (d: Drill, t: Trainee) => d.level === 'All' || d.level === t.levelLabel || (t.levelLabel === 'Advanced' && d.level === 'Intermediate')

export function buildPlan(t: Trainee, minutes = 60, swap: Record<number, number> = {}): Block[] {
  const last = t.history[0]
  const pick = (skill: SkillId, used: Set<string>, nth = 0) => {
    const fits = DRILLS.filter((d) => d.strokes.includes(skill) && !used.has(d.id) && levelFits(d, t) && !d.warmup)
    return fits.length ? fits[nth % fits.length] : undefined
  }
  const used = new Set<string>()
  const warm = DRILLS.find((d) => d.warmup && levelFits(d, t))!
  used.add(warm.id)
  const focuses: SkillId[] = [...(last?.weakSkills ?? []).slice(0, 1), last?.next ?? 'footwork']
  focuses.push((['serve', 'lob', 'footwork'] as SkillId[]).find((s) => !focuses.includes(s))!)
  const lengths = minutes >= 90 ? [15, 25, 30, 20] : [10, 15, 20, 15]
  const blocks: Block[] = [{ minutes: lengths[0], drill: warm, focus: 'Warm-up' }]
  focuses.forEach((f, i) => {
    const d = pick(f, used, swap[i + 1] ?? 0)
    if (d) used.add(d.id)
    blocks.push({ minutes: lengths[i + 1], drill: d, focus: skillName(f) })
  })
  if (t.groupOf) {
    blocks[1].variations = [`${t.groupOf[2]}: split step called out loud`, `${t.groupOf[0]} feeds slower balls`]
    blocks[3].variations = [`${t.groupOf[3]}: lob only from the back`]
  }
  return blocks
}
