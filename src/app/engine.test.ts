import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readNote } from './engine.ts'
import { EXAMPLE_NOTES, exampleData } from './data.ts'

const who = exampleData()

test('Sophie, English', () => {
  const r = readNote(EXAMPLE_NOTES[0].text, who)
  assert.deepEqual(r.target, { kind: 'trainee', id: 'ex-sophie' })
  assert.equal(r.level, 'Intermediate')
  assert.ok(r.worked.includes('bandeja'))
  assert.deepEqual(r.strengths, ['forehand'])
  assert.deepEqual(r.weak.map((w) => w.skill), ['bhVolley', 'footwork'])
  assert.equal(r.next, 'wallExits')
})

test('Karim, Lebanese and French', () => {
  const r = readNote(EXAMPLE_NOTES[1].text, who)
  assert.deepEqual(r.target, { kind: 'trainee', id: 'ex-karim' })
  assert.equal(r.minutes, 90)
  assert.deepEqual(r.strengths, ['bandeja'])
  assert.equal(r.weak[0].skill, 'vibora')
  assert.ok(r.injury?.includes('waja3'))
  assert.equal(r.next, 'chiquita')
})

test('Group B, players get their own weak points', () => {
  const r = readNote(EXAMPLE_NOTES[2].text, who)
  assert.deepEqual(r.target, { kind: 'group', id: 'ex-groupb' })
  assert.equal(r.minutes, 90)
  const byPlayer = Object.fromEntries(r.weak.map((w) => [w.playerId, w.skill]))
  assert.equal(byPlayer['ex-elie'], 'bhVolley')
  assert.equal(byPlayer['ex-tarek'], 'lob')
  assert.equal(r.next, 'serve')
})

test('A new name is offered as a new trainee', () => {
  const r = readNote('Rami Saleh. Beginner. His serve is too short. Next time forehand.', { trainees: [], groups: [] })
  assert.deepEqual(r.target, { kind: 'new', name: 'Rami Saleh' })
  assert.equal(r.level, 'Beginner')
  assert.equal(r.weak[0].skill, 'serve')
  assert.equal(r.next, 'forehand')
})

test('Arabic script', () => {
  const r = readNote('مايا، ٦٠ دقيقة. الفورهاند منيح، بس الباكهاند ضعيف. المرة الجاية سيرف', who)
  assert.ok(r.weak.some((w) => w.skill === 'backhand'))
  assert.deepEqual(r.strengths, ['forehand'])
  assert.equal(r.minutes, 60)
  assert.equal(r.next, 'serve')
})

test('Nothing heard is left empty, not guessed', () => {
  const r = readNote('Good session.', who)
  assert.deepEqual(r.target, { kind: 'none' })
  assert.deepEqual(r.unheard, ['who', 'minutes', 'next'])
})

test('French note', () => {
  const r = readNote('Sophie, une heure. On a travaillé la bandeja. Son revers est en retard. La prochaine fois, la vitre.', who)
  assert.deepEqual(r.target, { kind: 'trainee', id: 'ex-sophie' })
  assert.equal(r.minutes, 60)
  assert.ok(r.worked.includes('bandeja'))
  assert.equal(r.weak[0].skill, 'backhand')
  assert.equal(r.next, 'wallExits')
})

test('Every example note is read sensibly', () => {
  const [, , , maya, rami] = EXAMPLE_NOTES
  const m = readNote(maya.text, who)
  assert.deepEqual(m.target, { kind: 'trainee', id: 'ex-maya' })
  assert.equal(m.minutes, 60)
  assert.equal(m.mood, 'Happy')
  assert.ok(m.strengths.includes('forehand'))
  assert.equal(m.weak[0].skill, 'backhand')
  assert.equal(m.next, 'backhand')
  const r = readNote(rami.text, who)
  assert.deepEqual(r.target, { kind: 'new', name: 'Rami Saleh' })
  assert.equal(r.level, 'Beginner')
  assert.equal(r.weak[0].skill, 'serve')
  assert.equal(r.next, 'fhVolley')
})
