// Types, the skill list, the example data, and the message and plan builders.
// Everything is stored in the browser for now (see store.tsx).

export type SkillId =
  | 'forehand'
  | 'backhand'
  | 'fhVolley'
  | 'bhVolley'
  | 'bandeja'
  | 'vibora'
  | 'smash'
  | 'bajada'
  | 'wallExits'
  | 'serve'
  | 'return'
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
  { id: 'bajada', en: 'Bajada', fr: 'Bajada' },
  { id: 'wallExits', en: 'Wall exits', fr: 'Sorties de vitre' },
  { id: 'serve', en: 'Serve', fr: 'Service' },
  { id: 'return', en: 'Return', fr: 'Retour' },
  { id: 'chiquita', en: 'Chiquita', fr: 'Chiquita' },
  { id: 'lob', en: 'Lob', fr: 'Lob' },
  { id: 'footwork', en: 'Footwork', fr: 'Déplacements' },
]
export const skillName = (id: SkillId) => SKILLS.find((s) => s.id === id)?.en ?? id

export type Lang = 'en' | 'fr' | 'lb'
export type Script = 'latin' | 'arabizi' | 'arabic'
export type Gender = 'f' | 'm'
export type Level = 'Beginner' | 'Intermediate' | 'Advanced'
export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced']
export const levelStart: Record<Level, number> = { Beginner: 1.5, Intermediate: 2.5, Advanced: 3.5 }

export type WeakPoint = { text: string; skill?: SkillId; playerId?: string }

export type SessionEntry = {
  id: string
  date: string // ISO
  minutes: number
  worked: SkillId[]
  strengths: SkillId[]
  weak: WeakPoint[]
  next?: SkillId
  mood?: string
  injury?: string
  groupId?: string
  transcript?: string
}

export type Pack = { type: '10' | 'single' | 'term'; total: number; left: number }

export type Trainee = {
  id: string
  name: string
  gender: Gender
  levelLabel: Level
  rating: number
  lang: Lang
  script: Script
  isMinor: boolean
  parent?: string
  parentGender?: Gender
  goal: string
  pack: Pack
  skills: Partial<Record<SkillId, { start: number; now: number }>>
  history: SessionEntry[]
}

export type Group = {
  id: string
  name: string
  memberIds: string[]
  goal: string
  lang: Lang
  script: Script
  history: SessionEntry[]
}

export type Drill = {
  id: string
  name: string
  goal: string
  players: number
  balls: string
  level: Level | 'All'
  strokes: SkillId[]
  warmup?: boolean
}

export const uid = () => Math.random().toString(36).slice(2, 10)
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString()

/* ---------------- Examples (optional, loaded on request) ---------------- */

export function exampleData(): { trainees: Trainee[]; groups: Group[]; drills: Drill[] } {
  const t = (x: Omit<Trainee, 'history'> & { history?: SessionEntry[] }): Trainee => ({ history: [], ...x })
  const trainees: Trainee[] = [
    t({
      id: 'ex-sophie', name: 'Sophie Martin', gender: 'f', levelLabel: 'Intermediate', rating: 3, lang: 'fr', script: 'latin', isMinor: false,
      goal: 'Win at the net in her club league', pack: { type: '10', total: 10, left: 6 },
      skills: { forehand: { start: 3, now: 4 }, backhand: { start: 2.5, now: 3 }, bhVolley: { start: 1.5, now: 2 }, bandeja: { start: 2, now: 3 }, wallExits: { start: 1, now: 1.5 }, footwork: { start: 1.5, now: 2 } },
      history: [{ id: uid(), date: daysAgo(14), minutes: 60, worked: ['bandeja'], strengths: ['forehand'], weak: [{ text: 'Backhand volley late', skill: 'bhVolley' }], next: 'wallExits' }],
    }),
    t({
      id: 'ex-karim', name: 'Karim Haddad', gender: 'm', levelLabel: 'Advanced', rating: 4.5, lang: 'lb', script: 'arabizi', isMinor: false,
      goal: 'P250 tournament in March', pack: { type: '10', total: 10, left: 3 },
      skills: { forehand: { start: 4, now: 4.5 }, bandeja: { start: 3.5, now: 4 }, vibora: { start: 2.5, now: 3 }, smash: { start: 3, now: 3.5 }, chiquita: { start: 2, now: 2.5 } },
      history: [{ id: uid(), date: daysAgo(5), minutes: 90, worked: ['vibora', 'smash'], strengths: ['bandeja'], weak: [{ text: 'Víbora too flat', skill: 'vibora' }], next: 'chiquita', mood: 'Tired' }],
    }),
    t({
      id: 'ex-maya', name: 'Maya Khoury', gender: 'f', levelLabel: 'Beginner', rating: 1.5, lang: 'lb', script: 'arabic', isMinor: true, parent: 'Rania Khoury', parentGender: 'f',
      goal: 'Rally with her friends', pack: { type: '10', total: 10, left: 8 },
      skills: { forehand: { start: 1.5, now: 2 }, backhand: { start: 1, now: 1.5 }, serve: { start: 1, now: 1.5 } },
    }),
    ...(['Paul Azar', 'Nour Saad', 'Elie Khalil', 'Tarek Fares'] as const).map((name, i) =>
      t({
        id: `ex-${name.split(' ')[0].toLowerCase()}`, name, gender: (i === 1 ? 'f' : 'm') as Gender, levelLabel: 'Intermediate', rating: 2.5, lang: 'lb', script: 'arabizi', isMinor: false,
        goal: 'Transitions to the net', pack: { type: 'term', total: 0, left: 0 }, skills: { fhVolley: { start: 2, now: 2.5 }, lob: { start: 2, now: 2 } },
      }),
    ),
  ]
  const groups: Group[] = [{ id: 'ex-groupb', name: 'Group B', memberIds: ['ex-paul', 'ex-nour', 'ex-elie', 'ex-tarek'], goal: 'Transitions to the net', lang: 'lb', script: 'arabizi', history: [] }]
  return { trainees, groups, drills: starterDrills() }
}

export function starterDrills(): Drill[] {
  return [
    { id: uid(), name: 'Net warm-up, short volleys', goal: 'Hands and eyes awake', players: 2, balls: 'Basket', level: 'All', strokes: ['fhVolley', 'bhVolley'], warmup: true },
    { id: uid(), name: 'Split-step ladder', goal: 'Split step before every volley', players: 1, balls: 'Basket', level: 'All', strokes: ['bhVolley', 'fhVolley', 'footwork'] },
    { id: uid(), name: 'Back-glass exits', goal: 'Read the bounce, exit off the back glass', players: 1, balls: 'Basket', level: 'All', strokes: ['wallExits'] },
    { id: uid(), name: 'Serve and take the net', goal: 'First step in after the serve', players: 2, balls: 'Live', level: 'All', strokes: ['serve', 'footwork'] },
    { id: uid(), name: 'The X drill', goal: 'Crosscourt volleys, two at the net, two at the back', players: 4, balls: 'Live', level: 'Intermediate', strokes: ['fhVolley', 'bhVolley', 'lob'] },
    { id: uid(), name: 'Bandeja to the corner', goal: 'Contact in front, finish towards the net', players: 1, balls: 'Basket', level: 'All', strokes: ['bandeja'] },
    { id: uid(), name: 'Víbora cut', goal: 'Side spin, ball dies on the side glass', players: 1, balls: 'Basket', level: 'Advanced', strokes: ['vibora', 'smash'] },
    { id: uid(), name: 'Chiquita at the feet', goal: 'Soft and low to the net players', players: 2, balls: 'Live', level: 'All', strokes: ['chiquita', 'return'] },
    { id: uid(), name: 'Lob and recover', goal: 'Lob deep, then retake the net', players: 4, balls: 'Live', level: 'All', strokes: ['lob', 'footwork'] },
    { id: uid(), name: 'Mini-rally, forehand only', goal: 'Rhythm and contact point', players: 2, balls: 'Live', level: 'Beginner', strokes: ['forehand', 'footwork'], warmup: true },
    { id: uid(), name: 'Backhand mirror', goal: 'Shoulder turn on the backhand', players: 1, balls: 'Basket', level: 'All', strokes: ['backhand'] },
    { id: uid(), name: 'Bajada off the glass', goal: 'Attack the ball coming off the back glass', players: 1, balls: 'Basket', level: 'Advanced', strokes: ['bajada', 'wallExits'] },
  ]
}

// Five example voice notes, read aloud by the browser and typed into the note as if dictated.
export const EXAMPLE_NOTES: { label: string; who: string; lang: 'en-GB' | 'fr-FR' | 'ar-LB'; text: string }[] = [
  {
    label: 'Private lesson, English',
    who: 'Sophie',
    lang: 'en-GB',
    text: 'Sophie Martin. Intermediate. Today we worked on the bandeja. Her forehand is good, her backhand volley is late, she doesn’t move her feet after the serve. Next time, wall exits.',
  },
  {
    label: 'Lebanese and French, with an injury',
    who: 'Karim',
    lang: 'ar-LB',
    text: 'Karim, 90 minutes. Ktir mni7 el bandeja lyom, bas el víbora ba3da flat, il faut couper plus. 3ando chway waja3 bel kou3 el yamin. El marra el jeye chiquita.',
  },
  {
    label: 'Group of four, mixed',
    who: 'Group B',
    lang: 'fr-FR',
    text: 'Group B, 90 minutes. On a fait le X drill. Nour et Paul super au filet. Elie y2akhar el split step. Tarek lazem y3alle el lob, trop court. Next time serve and take the net.',
  },
  {
    label: 'Kid, messages go to the parent',
    who: 'Maya',
    lang: 'en-GB',
    text: 'Maya, one hour. She was happy today. We worked on the forehand and the serve. Her forehand is better, but her backhand is still weak. Next time backhand.',
  },
  {
    label: 'New player, French',
    who: 'Rami',
    lang: 'fr-FR',
    text: 'Rami Saleh. Débutant, une heure. On a travaillé le coup droit et le service. Son service est trop court. La prochaine fois, la volée.',
  },
]

/* ---------------- Messages in the trainee's language and register (F6) ---------------- */

type Who = 'm' | 'f' | 'pl'
type Tip = { en: string; fr: string; lb: (w: Who) => string; ar: (w: Who) => string }
const g = (w: Who, m: string, f: string, pl: string) => (w === 'f' ? f : w === 'pl' ? pl : m)
const same = (s: string) => () => s

const TIPS: Record<SkillId, Tip> = {
  forehand: { en: 'forehand: turn your shoulders early', fr: 'coup droit : tourne les épaules tôt', lb: (w) => g(w, 'forehand: barrem ktefak bakkir', 'forehand: barme ktefik bakkir', 'forehand: barmo ktefkon bakkir'), ar: (w) => g(w, 'forehand: برّم كتافك بكّير', 'forehand: برمي كتافِك بكّير', 'forehand: برموا كتافكن بكّير') },
  backhand: { en: 'backhand: shoulder turn, ball in front', fr: 'revers : épaule tournée, balle devant', lb: same('backhand: el kitf mbarram, w el tabe 2eddem'), ar: same('backhand: الكتف مبرّم، والطابة قدّام') },
  fhVolley: { en: 'volley in front of you, short swing', fr: 'volée devant toi, geste court', lb: (w) => g(w, 'el volley 2eddemak, w ma t2awwel el darbe', 'el volley 2eddemik, w ma t2awle el darbe', 'el volley 2eddemkon, w ma t2awlo el darbe'), ar: (w) => g(w, 'الـ volley قدّامك، وما تطوّل الضربة', 'الـ volley قدّامِك، وما تطوّلي الضربة', 'الـ volley قدّامكن، وما تطوّلوا الضربة') },
  bhVolley: { en: 'split step before every volley', fr: 'split step avant chaque volée', lb: same('split step abel kel volley'), ar: same('split step قبل كل volley') },
  bandeja: { en: 'bandeja: hit the ball in front of you', fr: 'bandeja : frappe la balle devant toi', lb: (w) => g(w, 'bandeja: edrob el tabe 2eddemak', 'bandeja: edrbe el tabe 2eddemik', 'bandeja: edrbo el tabe 2eddemkon'), ar: (w) => g(w, 'bandeja: اضرب الطابة قدّامك', 'bandeja: اضربي الطابة قدّامِك', 'bandeja: اضربوا الطابة قدّامكن') },
  vibora: { en: 'víbora: cut the side of the ball', fr: 'víbora : coupe la balle sur le côté', lb: (w) => g(w, 'víbora: 2oss el tabe 3al jamb', 'víbora: 2osse el tabe 3al jamb', 'víbora: 2osso el tabe 3al jamb'), ar: (w) => g(w, 'víbora: قصّ الطابة عالجنب', 'víbora: قصّي الطابة عالجنب', 'víbora: قصّوا الطابة عالجنب') },
  smash: { en: 'smash: only when the ball is really high', fr: 'smash : seulement quand la balle est vraiment haute', lb: same('smash: bas iza el tabe ktir 3alye'), ar: same('smash: بس إذا الطابة كتير عالية') },
  bajada: { en: 'bajada: wait for the ball after the glass', fr: 'bajada : attends la balle après la vitre', lb: (w) => g(w, 'bajada: stanna el tabe ba3d el glass', 'bajada: stanne el tabe ba3d el glass', 'bajada: stanno el tabe ba3d el glass'), ar: (w) => g(w, 'bajada: استنّى الطابة بعد الـ glass', 'bajada: استنّي الطابة بعد الـ glass', 'bajada: استنّوا الطابة بعد الـ glass') },
  wallExits: { en: 'back glass: let the ball come off, then play it', fr: 'vitre : laisse la balle sortir, puis joue-la', lb: (w) => g(w, 'back glass: khalli el tabe tetla3, ba3den l3abha', 'back glass: khalli el tabe tetla3, ba3den l3abiya', 'back glass: khallo el tabe tetla3, ba3den l3abouwa'), ar: (w) => g(w, 'back glass: خلّي الطابة تطلع، بعدين العبها', 'back glass: خلّي الطابة تطلع، بعدين العبيها', 'back glass: خلّوا الطابة تطلع، بعدين العبوها') },
  serve: { en: 'serve deep, then take the net', fr: 'sers long, puis monte au filet', lb: (w) => g(w, 'serve la wara, w tla3 3al net', 'serve la wara, w tla3e 3al net', 'serve la wara, w tla3o 3al net'), ar: (w) => g(w, 'سيرف لورا، وطلاع عالنت', 'سيرف لورا، وطلعي عالنت', 'سيرف لورا، وطلعوا عالنت') },
  return: { en: 'return low, to the feet of the net player', fr: 'retour bas, dans les pieds du joueur au filet', lb: same('return wate, 3a ejrayn le 3al net'), ar: same('return واطي، عإجرين يلّي عالنت') },
  chiquita: { en: 'chiquita: soft and low at their feet', fr: 'chiquita : douce et basse dans les pieds', lb: same('chiquita: shway shway w wate 3a ejrayon'), ar: same('chiquita: شوي شوي وواطية عإجريهن') },
  lob: { en: 'lob higher and deeper, aim for the back glass', fr: 'lob plus haut et plus long, vise la vitre', lb: (w) => g(w, '3alle el lob aktar, w ba3to 3al back glass', '3alle el lob aktar, w ba3tih 3al back glass', '3allo el lob aktar, w ba3touh 3al back glass'), ar: (w) => g(w, 'علّي الـ lob أكتر، وبعتو عالـ back glass', 'علّي الـ lob أكتر، وبعتيه عالـ back glass', 'علّوا الـ lob أكتر، وبعتوه عالـ back glass') },
  footwork: { en: 'keep your feet moving after every shot', fr: 'continue à bouger tes pieds après chaque coup', lb: (w) => g(w, '7arrek ejrayk ba3d kel darbe', '7arrke ejrayki ba3d kel darbe', '7arrko ejraykon ba3d kel darbe'), ar: (w) => g(w, 'حرّك إجريك بعد كل ضربة', 'حرّكي إجريكي بعد كل ضربة', 'حرّكوا إجريكن بعد كل ضربة') },
}

const NEXT_AR: Partial<Record<SkillId, string>> = { wallExits: 'الـ back glass', serve: 'سيرف وطلعة عالنت', footwork: 'الـ footwork' }
const NEXT_FR = (s: SkillId) => SKILLS.find((x) => x.id === s)!.fr.toLowerCase()

export type MsgVariant = 'en' | 'fr' | 'arabizi' | 'arabic'

export function defaultVariant(lang: Lang, script: Script): MsgVariant {
  if (lang === 'lb') return script === 'arabic' ? 'arabic' : 'arabizi'
  return lang
}

export type MessageInput = {
  first: string // trainee first name, or group name
  who: Who
  minor?: { parent: string; parentGender?: Gender }
  weakSkills: SkillId[]
  next?: SkillId
  perPlayer?: { name: string; skill: SkillId }[]
}

export function draftMessage(m: MessageInput, v: MsgVariant): string {
  const tips = [...new Set(m.weakSkills)].slice(0, 2).map((s) => TIPS[s])
  const forWho: Who = m.minor ? 'pl' : m.who
  const nx = m.next
  const parentFirst = m.minor?.parent.split(' ')[0]

  if (v === 'en') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.en}`)
    if (nx) lines.push(`${lines.length + 1}. next time: ${skillName(nx).toLowerCase()}`)
    const head = m.minor ? `Hi ${parentFirst}! Quick update on ${m.first}'s session today 🎾` : m.who === 'pl' ? 'Great session today, team! 🎾' : `Great session today, ${m.first}! 🎾`
    const per = m.perPlayer?.map((p) => `${p.name}: ${TIPS[p.skill].en}`) ?? []
    return [head, ...lines, ...per, 'Homework: 10 min of wall practice.', 'Vamos! 💪'].join('\n')
  }
  if (v === 'fr') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.fr}`)
    if (nx) lines.push(`${lines.length + 1}. la prochaine fois : ${NEXT_FR(nx)}`)
    const head = m.minor ? `Bonjour ${parentFirst} ! Petit point sur la séance de ${m.first} 🎾` : m.who === 'pl' ? 'Super séance aujourd’hui l’équipe ! 🎾' : `Super séance aujourd’hui ${m.first} ! 🎾`
    const per = m.perPlayer?.map((p) => `${p.name} : ${TIPS[p.skill].fr}`) ?? []
    return [head, ...lines, ...per, 'Devoir : 10 min contre le mur.', 'Vamos ! 💪'].join('\n')
  }
  if (v === 'arabizi') {
    const lines = tips.map((x, i) => `${i + 1}. ${x.lb(forWho)}`)
    if (nx) lines.push(`${lines.length + 1}. el marra el jeye: ${nx === 'serve' ? 'serve w tal3a 3al net' : skillName(nx).toLowerCase()}`)
    const head = m.minor
      ? `Marhaba ${parentFirst}! Hayda update 3an session ${m.first} lyom 🎾`
      : `${g(m.who, 'Ya3tik', 'Ya3tiki', 'Ya3tikon')} el 3afye${m.who === 'pl' ? '' : ` ya ${m.first}`}! 🎾`
    const per = m.perPlayer?.map((p) => `${p.name}: ${TIPS[p.skill].lb('m')}`) ?? []
    return [head, ...lines, ...per, 'Homework: 10 min 3al 7eyt.', 'Yalla vamos! 💪'].join('\n')
  }
  const ar = ['١', '٢', '٣']
  const lines = tips.map((x, i) => `${ar[i]}. ${x.ar(forWho)}`)
  if (nx) lines.push(`${ar[lines.length]}. المرة الجاية: ${NEXT_AR[nx] ?? `الـ ${skillName(nx).toLowerCase()}`}`)
  const head = m.minor
    ? `مرحبا ${parentFirst}! هيدا update عن سيشن ${m.first} اليوم 🎾`
    : `${g(m.who, 'يعطيك', 'يعطيكي', 'يعطيكن')} العافية${m.who === 'pl' ? '' : ` يا ${m.first}`}! 🎾`
  const per = m.perPlayer?.map((p) => `${p.name}: ${TIPS[p.skill].ar('m')}`) ?? []
  return [head, ...lines, ...per, 'Homework: ١٠ دقايق عالحيط.', 'يلّا vamos! 💪'].join('\n')
}

export const RENEW: Record<MsgVariant, (first: string, fem: boolean, left: number) => string> = {
  en: (n, _f, l) => `Hi ${n}! ${l === 0 ? 'Your pack is finished' : `Only ${l} lesson${l > 1 ? 's' : ''} left on your pack`} 🎾 Do you want to renew? Vamos! 💪`,
  fr: (n, _f, l) => `Salut ${n} ! ${l === 0 ? 'Ton pack est terminé' : `Plus que ${l} leçon${l > 1 ? 's' : ''} sur ton pack`} 🎾 Tu veux renouveler ? Vamos ! 💪`,
  arabizi: (n, f, l) => `Hi ${n}! ${l === 0 ? 'Khelis el pack' : `Ba2ye bas ${l} lesson${l > 1 ? 's' : ''} bel pack`} 🎾 ${f ? 'Baddik tjaddide' : 'Baddak tjadded'}? Yalla vamos! 💪`,
  arabic: (n, f, l) => `هاي ${n}! ${l === 0 ? 'خلص الـ pack' : `باقي بس ${l === 1 ? 'درس واحد' : l === 2 ? 'درسين' : `${l} دروس`} بالـ pack`} 🎾 ${f ? 'بدّك تجدّدي' : 'بدّك تجدّد'}؟ يلّا vamos! 💪`,
}

/* ---------------- Next-session plan (F4) ---------------- */

export type Block = { minutes: number; drill?: Drill; focus: string; skill?: SkillId; variations?: string[] }

const levelFits = (d: Drill, l: Level) => d.level === 'All' || d.level === l || (l === 'Advanced' && d.level === 'Intermediate')

export function buildPlan(opts: {
  drills: Drill[]
  level: Level
  minutes: number
  last?: SessionEntry
  players?: { name: string; weak?: SkillId }[]
  swap?: Record<number, number>
}): Block[] {
  const { drills, level, minutes, last, players, swap = {} } = opts
  const focuses: SkillId[] = []
  const add = (s?: SkillId) => {
    if (s && !focuses.includes(s)) focuses.push(s)
  }
  add(last?.weak.find((w) => w.skill)?.skill)
  add(last?.next)
  for (const s of ['serve', 'footwork', 'lob'] as SkillId[]) if (focuses.length < 3) add(s)

  const used = new Set<string>()
  const warm = drills.find((d) => d.warmup && levelFits(d, level)) ?? drills.find((d) => d.warmup)
  const lengths = minutes >= 90 ? [15, 25, 30, 20] : minutes >= 75 ? [10, 20, 25, 20] : [10, 15, 20, 15]
  const blocks: Block[] = [{ minutes: lengths[0], drill: warm, focus: 'Warm-up' }]
  if (warm) used.add(warm.id)
  focuses.slice(0, 3).forEach((f, i) => {
    const fits = drills.filter((d) => d.strokes.includes(f) && !used.has(d.id) && !d.warmup && levelFits(d, level))
    const d = fits.length ? fits[(swap[i + 1] ?? 0) % fits.length] : undefined
    if (d) used.add(d.id)
    blocks.push({ minutes: lengths[i + 1], drill: d, focus: skillName(f), skill: f })
  })
  if (players?.length) {
    for (const p of players) {
      if (!p.weak) continue
      const b = blocks.find((x) => x.skill === p.weak) ?? blocks[1]
      ;(b.variations ??= []).push(`${p.name.split(' ')[0]}: extra work on ${skillName(p.weak).toLowerCase()}`)
    }
  }
  return blocks
}
