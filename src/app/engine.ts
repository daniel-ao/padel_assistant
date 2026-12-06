// Reads a coach's note (spoken or typed) and turns it into a session card.
// Deterministic and rule-based, like the dental assistant: it never invents anything that is not
// in the note, and whatever it did not hear is left empty for the coach to fill on the confirm card.
// It understands English, French and Lebanese Arabic (Arabizi and Arabic script), mixed in one sentence.

import type { Group, Level, SkillId, Trainee, WeakPoint } from './data'

// Word boundaries that work for Arabic and accented letters too (JavaScript's \b only knows a–z).
// Arabic words may carry a joined article or preposition: ال، بال، عال، وال.
const AR_PREFIX = '(?:ال|بال|عال|وال|و|ب)?'
function words(list: string[]): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${AR_PREFIX}(?:${list.join('|')})(?![\\p{L}\\p{N}])`, 'iu')
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wordRe = (w: string) => words([escape(w)])
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[’`]/g, "'")

// Longest phrases first, so "backhand volley" wins over "backhand".
const SKILL_WORDS: [SkillId, string[]][] = [
  ['bhVolley', ['backhand volley', 'volley backhand', 'volée de revers', 'volee de revers', 'volée revers', 'bh volley', 'split step', 'split-step', 'سبليت ستب']],
  ['fhVolley', ['forehand volley', 'volley forehand', 'volée de coup droit', 'volee de coup droit', 'fh volley', 'volley', 'volleys', 'volée', 'volées', 'volee', 'au filet', 'at the net', '3al net', 'فولي']],
  ['wallExits', ['wall exits', 'wall exit', 'back glass', 'back-glass', 'sortie de vitre', 'sorties de vitre', 'la vitre', 'vitre', 'the glass', 'glass', 'el 7eyt', 'الحيط', 'القزاز']],
  ['bandeja', ['bandeja', 'bandejas', 'باندیخا', 'باندخا']],
  ['vibora', ['víbora', 'vibora', 'viboras', 'فيبورا']],
  ['smash', ['smash', 'smatch', 'remate', 'por tres', 'por 3', 'سماش']],
  ['bajada', ['bajada', 'bajadas']],
  ['chiquita', ['chiquita', 'chiquitas']],
  ['return', ['return', 'returns', 'retour', 'retours', 'ريتيرن']],
  ['serve', ['serve', 'serves', 'service', 'servir', 'serv', 'سيرف']],
  ['lob', ['lob', 'lobs', 'globo', 'لوب']],
  ['forehand', ['forehand', 'coup droit', 'drive', 'فورهاند']],
  ['backhand', ['backhand', 'revers', 'reves', 'باكهاند']],
  ['footwork', ['footwork', 'feet', 'foot work', 'pieds', 'jambes', 'déplacement', 'déplacements', 'deplacement', 'ejr', 'ejrayha', 'ejrayh', 'ejrayk', 'إجريه', 'إجريها', 'move his feet', 'move her feet']],
]

const NEXT_RE = words(['next time', 'next session', 'next lesson', 'next week', 'la prochaine fois', 'prochaine fois', 'prochaine séance', 'prochain cours', 'la prochaine', 'el marra el jeye', 'lmarra ljeye', 'el mara el jeye', 'marra jeye', 'المرة الجاية', 'الجاية'])
const WORKED_RE = words(['worked on', 'work on', 'today we', 'we did', 'we worked', 'practiced', 'practised', 'drilled', 'on a travaillé', 'on a fait', 'travaillé', 'chtaghalna', 'shtaghalna', 'eshtaghalna', '3melna', 'e3melna', 'اشتغلنا', 'عملنا'])
const GOOD_RE = words(['good', 'great', 'excellent', 'solid', 'nice', 'better', 'improved', 'improving', 'strong', 'perfect', 'well', 'bien', 'très bien', 'super', 'top', 'meilleur', 'progrès', 'mni7', 'mnih', 'mnee7', 'ktir mni7', '7elo', 'helo', 'mumtaz', 'a7san', 'ahsan', 'tmem', 'منيح', 'ممتاز', 'حلو', 'أحسن', 'احسن'])
const BAD_RE = words(['late', 'bad', 'weak', 'not', "doesn'?t", "don'?t", "isn'?t", 'never', 'struggles?', 'struggling', 'problems?', 'mistakes?', 'flat', 'short', 'slow', 'too', 'missing', 'misses', 'forgets?', 'needs?', 'has to', 'must', 'should', 'lazem', 'lezem', 'lezim', 'y2akhar', 'm2akhar', 'ba3do', 'ba3da', 'mech', 'mich', 'msh', 'mish', 'ma by', 'retard', 'en retard', 'pas', 'trop', 'mauvais', 'faible', 'difficile', 'il faut', 'doit', 'oublie', 'ضعيف', 'مش', 'بعدو', 'بعدا', 'لازم', 'متأخر'])
const PAIN_RE = words(['pain', 'hurts?', 'hurting', 'injury', 'injured', 'sore', 'douleur', 'mal (?:au|à|a la|aux)', 'blessure', 'blessé', 'waja3', 'wja3', 'byouja3', 'bywaja3', 'وجع', 'بيوجع', 'موجوع'])

const MOODS: [string, RegExp][] = [
  ['Tired', words(['tired', 'exhausted', 'fatigué', 'fatiguée', 'crevé', 'ta3ban', 'ta3bene', 'ta3bane', 'تعبان', 'تعبانة'])],
  ['Motivated', words(['motivated', 'motivé', 'motivée', 'keen', 'm7ammas', 'متحمّس', 'متحمس'])],
  ['Happy', words(['happy', 'content', 'contente', 'mabsout', 'mabsouta', 'مبسوط', 'مبسوطة'])],
  ['Frustrated', words(['frustrated', 'annoyed', 'frustré', 'énervé', 'm3assab', 'متعصّب', 'معصّب'])],
  ['Good energy', words(['good energy', 'bonne énergie', 'energy'])],
]
const LEVELS: [Level, RegExp][] = [
  ['Beginner', words(['beginner', 'débutant', 'débutante', 'debutant', 'mbtade2', 'mobtade2', 'مبتدئ'])],
  ['Intermediate', words(['intermediate', 'intermédiaire', 'intermediaire', 'wasat', 'متوسط'])],
  ['Advanced', words(['advanced', 'avancé', 'avancée', 'confirmé', 'confirmée', 'pro', 'متقدّم', 'متقدم'])],
]


export function skillsIn(text: string): SkillId[] {
  let t = norm(text)
  const found: { id: SkillId; at: number }[] = []
  for (const [id, list] of SKILL_WORDS) {
    for (const w of list) {
      const re = new RegExp(wordRe(w).source, 'giu')
      let m: RegExpExecArray | null
      while ((m = re.exec(t))) {
        const prev = found.find((f) => f.id === id)
        if (!prev) found.push({ id, at: m.index })
        else prev.at = Math.min(prev.at, m.index)
      }
      t = t.replace(re, (x) => ' '.repeat(x.length)) // keep positions, stop shorter words matching again
    }
  }
  return found.sort((x, y) => x.at - y.at).map((f) => f.id)
}

export function minutesIn(text: string): number | undefined {
  const t = norm(text)
  const hm = t.match(/(\d)\s*h\s*(\d{2})/)
  if (hm) return +hm[1] * 60 + +hm[2]
  const m = t.match(/(\d{2,3})\s*(min|mins|minutes|mn|d2i2a|da2i2a|دقيقة|دقايق)(?!\p{L})/u)
  if (m) return +m[1]
  if (/(an hour and a half|1\.5 ?h|une heure et demie|sa3a w nos|ساعة ونص)/u.test(t)) return 90
  if (/(?<!\p{L})(two hours|2 ?h|deux heures|sa3tein|ساعتين)(?!\p{L})/u.test(t)) return 120
  if (/(?<!\p{L})(one hour|an hour|1 ?h|une heure|sa3a|ساعة)(?!\p{L})/u.test(t)) return 60
  return undefined
}

// Splits into short clauses: sentences, then "but", "mais", "bas" and commas.
export function clauses(text: string): string[] {
  return text
    .split(/[.!?;\n،؛]+|,\s+|\s+(?:but|mais|bas|بس|w ba3den|and then|et puis)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
}

export type Who = { trainees: Trainee[]; groups: Group[] }
export type Target = { kind: 'trainee'; id: string } | { kind: 'group'; id: string } | { kind: 'new'; name: string } | { kind: 'none' }

const firstName = (n: string) => n.split(/\s+/)[0]

export function findTarget(text: string, who: Who): Target {
  const head = norm(text.slice(0, 80))
  for (const g of who.groups) if (wordRe(norm(g.name)).test(head)) return { kind: 'group', id: g.id }
  for (const t of who.trainees) if (wordRe(norm(t.name)).test(head)) return { kind: 'trainee', id: t.id }
  for (const t of who.trainees) if (wordRe(norm(firstName(t.name))).test(head)) return { kind: 'trainee', id: t.id }
  // An unknown name at the very start: "Rami Saleh. Beginner…" or "Rami, 60 minutes…"
  const m = text.trim().match(/^([A-ZÀ-Ý][\p{L}'-]+(?:\s+[A-ZÀ-Ý][\p{L}'-]+)?)\s*[.,:–-]/u)
  if (m && !skillsIn(m[1]).length && !/^(today|aujourd|next|la|le|on|we|el|lyom)/i.test(m[1])) return { kind: 'new', name: m[1] }
  return { kind: 'none' }
}

export type Reading = {
  target: Target
  minutes?: number
  level?: Level
  worked: SkillId[]
  strengths: SkillId[]
  weak: WeakPoint[]
  next?: SkillId
  mood?: string
  injury?: string
  unheard: string[] // what the coach should check: things the note did not say
}

const tidy = (s: string) => {
  const c = s.replace(/^\s*(and|et|w|bas|but|mais)\s+/i, '').trim()
  return c.charAt(0).toUpperCase() + c.slice(1)
}

export function readNote(text: string, who: Who, forced?: Target): Reading {
  const target = forced && forced.kind !== 'none' ? forced : findTarget(text, who)
  const members =
    target.kind === 'group' ? who.groups.find((g) => g.id === target.id)!.memberIds.map((id) => who.trainees.find((t) => t.id === id)!).filter(Boolean) : []

  const r: Reading = { target, worked: [], strengths: [], weak: [], unheard: [] }
  const n = norm(text)
  r.minutes = minutesIn(n)
  r.level = LEVELS.find(([, re]) => re.test(n))?.[0]
  r.mood = MOODS.find(([, re]) => re.test(n))?.[0]

  const push = (arr: SkillId[], s: SkillId) => {
    if (!arr.includes(s)) arr.push(s)
  }

  // "Next time, wall exits": the skill can come in the clause after the words "next time".
  let nextPending = false
  for (const raw of clauses(text)) {
    const c = norm(raw)
    const skills = skillsIn(c)
    if (PAIN_RE.test(c)) {
      r.injury = tidy(raw)
      continue
    }
    if (NEXT_RE.test(c) || nextPending) {
      if (skills[0]) {
        r.next ??= skills[0]
        nextPending = false
      } else nextPending = true
      continue
    }
    if (!skills.length) continue
    const player = members.find((p) => wordRe(norm(firstName(p.name))).test(c))
    const bad = BAD_RE.test(c)
    const good = GOOD_RE.test(c) && !bad
    if (WORKED_RE.test(c) && !bad && !good) {
      skills.forEach((s) => push(r.worked, s))
      continue
    }
    if (bad) {
      r.weak.push({ text: tidy(raw), skill: skills[0], playerId: player?.id })
      push(r.worked, skills[0])
    } else if (good) {
      skills.forEach((s) => push(r.strengths, s))
    } else {
      skills.forEach((s) => push(r.worked, s))
    }
  }
  // A drill named in the note counts as worked on.
  if (/\bx drill\b/i.test(n)) ['fhVolley', 'bhVolley'].forEach((s) => push(r.worked, s as SkillId))

  if (target.kind === 'none') r.unheard.push('who')
  if (!r.minutes) r.unheard.push('minutes')
  if (!r.next) r.unheard.push('next')
  return r
}
