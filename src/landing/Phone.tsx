import { draftMessage, exampleData, skillName, type SkillId } from '../app/data'
import { Check, Mic } from '../shared/icons'

// The phone in "How it works". Five screens stacked; the active one fades in over the others.

const sophie = exampleData().trainees[0]
const note = { worked: ['bandeja'] as SkillId[], strengths: ['forehand'] as SkillId[], weak: ['Backhand volley late', 'No footwork after serve'], next: 'wallExits' as SkillId }

function Status({ time }: { time: string }) {
  return (
    <div className="ph__status">
      <span>{time}</span>
      <span className="ph__net">
        <i /> offline · 1 queued
      </span>
    </div>
  )
}

function TalkScreen() {
  return (
    <div className="ph__screen ph__screen--dark">
      <Status time="18:52" />
      <p className="ph__eyebrow">Next session · 19:00</p>
      <p className="ph__title">Group B · 4 players</p>
      <p className="ph__sub">Court 3 · Transitions to the net</p>
      <div className="ph__orb">
        <span className="ph__ring" />
        <span className="ph__ring ph__ring--2" />
        <span className="ph__orb-core">
          <Mic />
        </span>
      </div>
      <div className="ph__wave" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${(i * 73) % 900}ms` }} />
        ))}
      </div>
      <p className="ph__hint">Listening · 0:21</p>
    </div>
  )
}

function StructureScreen() {
  const parts: [string, string?][] = [
    ['Sophie Martin', 'who'],
    ['. Intermediate. Today we worked on the '],
    ['bandeja', 'worked'],
    ['. Her '],
    ['forehand is good', 'good'],
    [', her '],
    ['backhand volley is late', 'weak'],
    [', she '],
    ['doesn’t move her feet after the serve', 'weak'],
    ['. Next time, '],
    ['wall exits', 'next'],
    ['.'],
  ]
  return (
    <div className="ph__screen">
      <Status time="18:53" />
      <p className="ph__eyebrow">Structuring</p>
      <p className="ph__transcript">
        {parts.map(([t, k], i) =>
          k ? (
            <mark key={i} className={`tag tag--${k}`} style={{ animationDelay: `${i * 90}ms` }}>
              {t}
            </mark>
          ) : (
            <span key={i}>{t}</span>
          ),
        )}
      </p>
      <div className="ph__legend">
        <span className="tag tag--who">who</span>
        <span className="tag tag--worked">worked</span>
        <span className="tag tag--good">good</span>
        <span className="tag tag--weak">to work</span>
        <span className="tag tag--next">next</span>
      </div>
    </div>
  )
}

export function ConfirmScreen() {
  return (
    <div className="ph__screen">
      <Status time="18:54" />
      <p className="ph__eyebrow">Confirm</p>
      <p className="ph__title">{sophie.name}</p>
      <p className="ph__sub">Intermediate · 3.0 · 60 min</p>
      <dl className="ph__card">
        <div>
          <dt>Worked on</dt>
          <dd>{note.worked.map(skillName).join(', ')}</dd>
        </div>
        <div>
          <dt>Good</dt>
          <dd>{note.strengths.map(skillName).join(', ')}</dd>
        </div>
        <div>
          <dt>To work</dt>
          <dd>{note.weak.join(' · ')}</dd>
        </div>
        <div>
          <dt>Next time</dt>
          <dd>{skillName(note.next)}</dd>
        </div>
      </dl>
      <div className="ph__effects">
        <span>Pack 6 → 5</span>
        <span>Bandeja ↑</span>
      </div>
      <span className="ph__confirm">
        <Check /> Confirm
      </span>
      <p className="ph__hint">Tap any line to fix it</p>
    </div>
  )
}

function ProfileScreen() {
  const rows = Object.entries(sophie.skills).slice(0, 7) as [string, { start: number; now: number }][]
  return (
    <div className="ph__screen">
      <Status time="18:55" />
      <p className="ph__eyebrow">Profile</p>
      <p className="ph__title">{sophie.name}</p>
      <p className="ph__sub">Intermediate · 3.0 · FR · 5 lessons left</p>
      <div className="ph__skills">
        {rows.map(([k, v]) => (
          <div key={k} className="ph__skill">
            <span>{skillName(k as never)}</span>
            <span className="ph__bar">
              <i style={{ width: `${(v!.now / 5) * 100}%` }} />
              <b style={{ left: `${(v!.start / 5) * 100}%` }} />
            </span>
            <span className="ph__num">{v!.now}</span>
          </div>
        ))}
      </div>
      <p className="ph__hint">| = three months ago</p>
    </div>
  )
}

function MessageScreen() {
  return (
    <div className="ph__screen">
      <Status time="18:56" />
      <p className="ph__eyebrow">Message</p>
      <p className="ph__title">To Sophie</p>
      <p className="ph__sub">Arabizi · her register</p>
      <p className="ph__bubble">{draftMessage({ first: 'Sophie', who: 'f', weakSkills: ['bhVolley', 'footwork'], next: 'wallExits' }, 'arabizi')}</p>
      <span className="ph__confirm ph__confirm--wa">Send on WhatsApp</span>
    </div>
  )
}

const SCREENS = [TalkScreen, StructureScreen, ConfirmScreen, ProfileScreen, MessageScreen]

export function Phone({ active }: { active: number }) {
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone__notch" />
      {SCREENS.map((S, i) => (
        <div key={i} className={`phone__layer ${i === active ? 'is-active' : ''}`}>
          <S />
        </div>
      ))}
    </div>
  )
}
