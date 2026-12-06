// The personalised training plan as a PDF (A4), in the brand colours.
// jsPDF is loaded only when the coach asks for the PDF.

import { skillName, type Block, type SkillId, type Trainee } from './data'

const INK: RGB = [22, 32, 28]
const INK2: RGB = [51, 64, 58]
const MUTED: RGB = [106, 116, 111]
const COURT: RGB = [29, 74, 62]
const COURT2: RGB = [46, 105, 86]
const SOFT: RGB = [220, 231, 225]
const BALL: RGB = [221, 232, 91]
const CLAY: RGB = [180, 83, 47]
const CLAYSOFT: RGB = [243, 226, 217]
const PAPER: RGB = [247, 245, 239]
const PAPER2: RGB = [239, 236, 227]
const LINE: RGB = [216, 212, 200]
type RGB = [number, number, number]

// The Court Fade, same 25 stops as the site.
const FADE = '#16201c #17231f #182722 #192c26 #1a312a #1b372e #1c3c33 #1c4137 #1d463b #1d4a3e #1f4e41 #225345 #25594a #29604f #2c6553 #306a56 #3f7459 #52815b #66905d #7ca05f #92b060 #a7c060 #bcd05f #cedd5d #dde85b'
  .split(' ')
  .map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB)

export type PlanPdf = {
  title: string // player or group name
  subtitle: string // level · length
  coach: string
  goal?: string
  minutes: number
  blocks: Block[]
  lastSession?: { date: string; worked: SkillId[]; weak: string[]; next?: SkillId }
  players?: { name: string; focus: string; pack: string }[]
  skills?: Trainee['skills']
}

export async function downloadPlanPdf(p: PlanPdf) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210
  const M = 18
  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const text = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const draw = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])

  // Page ground and header band.
  fill(PAPER)
  doc.rect(0, 0, W, 297, 'F')
  fill(INK)
  doc.rect(0, 0, W, 62, 'F')
  // The fade, as 25 thin bands under the header: never one colour snapping into another.
  FADE.forEach((c, i) => {
    fill(c)
    doc.rect((W / FADE.length) * i, 62, W / FADE.length + 0.3, 3, 'F')
  })
  // Logo: the ball with its two seams.
  fill(BALL)
  doc.circle(M + 4, 16, 4, 'F')
  draw(INK)
  doc.setLineWidth(0.5)
  doc.line(M + 1.6, 13.5, M + 1.6, 18.5)
  doc.line(M + 6.4, 13.5, M + 6.4, 18.5)
  text(PAPER)
  doc.setFont('times', 'normal')
  doc.setFontSize(12)
  doc.text('Padel Assistant', M + 11, 17.3)
  text(BALL)
  doc.setFont('courier', 'bold')
  doc.setFontSize(8)
  doc.text('NEXT SESSION PLAN', W - M, 17.3, { align: 'right' })

  text(PAPER)
  doc.setFont('times', 'normal')
  doc.setFontSize(30)
  doc.text(p.title, M, 39)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  text([200, 210, 204])
  doc.text(p.subtitle, M, 48)
  const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  doc.text(`${date} · Coach: ${p.coach}`, M, 54)

  let y = 76

  // Focus today, from the last note and the goal.
  const focus: string[] = []
  if (p.lastSession?.next) focus.push(`Next focus from the last session: ${skillName(p.lastSession.next).toLowerCase()}`)
  if (p.lastSession?.weak.length) focus.push(`Still to work: ${p.lastSession.weak.slice(0, 3).join(' · ')}`)
  if (p.goal) focus.push(`Goal: ${p.goal}`)
  if (focus.length) {
    fill(SOFT)
    const h = 9 + focus.length * 5.6
    doc.roundedRect(M, y, W - 2 * M, h, 3, 3, 'F')
    text(COURT2)
    doc.setFont('courier', 'bold')
    doc.setFontSize(7.5)
    doc.text('FOCUS TODAY', M + 5, y + 6.5)
    text(INK)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    focus.forEach((f, i) => doc.text(doc.splitTextToSize(f, W - 2 * M - 10)[0], M + 5, y + 12.5 + i * 5.6))
    y += h + 9
  }

  // Timeline: one bar, each block's share of the session, coloured along the fade.
  const total = p.blocks.reduce((a, b) => a + b.minutes, 0) || 1
  let x = M
  const barW = W - 2 * M
  p.blocks.forEach((b, i) => {
    const w = (b.minutes / total) * barW
    const c = FADE[Math.round(((i + 0.5) / p.blocks.length) * 15) + 6]
    fill(c)
    doc.roundedRect(x + 0.6, y, w - 1.2, 9, 2, 2, 'F')
    text(i >= p.blocks.length - 1 ? INK : PAPER)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.text(`${b.minutes} min`, x + 3, y + 5.9)
    x += w
  })
  text(MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.text('0', M, y + 13.5)
  doc.text(`${total} min`, W - M, y + 13.5, { align: 'right' })
  y += 21

  // Blocks.
  let start = 0
  p.blocks.forEach((b, i) => {
    const lines: string[] = b.drill ? doc.splitTextToSize(`${b.drill.goal}. ${b.drill.players} player${b.drill.players > 1 ? 's' : ''}, ${b.drill.balls.toLowerCase()} balls.`, 120) : ['No drill in your library fits yet. Add one for this focus.']
    const vars = b.variations ?? []
    const h = 17 + lines.length * 4.6 + vars.length * 4.8
    fill(b.drill ? [255, 255, 255] : PAPER2)
    draw(LINE)
    doc.setLineWidth(0.25)
    doc.roundedRect(M, y, W - 2 * M, h, 3, 3, 'FD')
    // minutes
    text(COURT)
    doc.setFont('times', 'normal')
    doc.setFontSize(24)
    doc.text(String(b.minutes), M + 6, y + 13)
    doc.setFontSize(9)
    text(MUTED)
    doc.setFont('helvetica', 'normal')
    doc.text(`${start}–${start + b.minutes} min`, M + 6, y + 19)
    // body
    text(COURT2)
    doc.setFont('courier', 'bold')
    doc.setFontSize(7.5)
    doc.text(`${String(i + 1).padStart(2, '0')} · ${b.focus.toUpperCase()}`, M + 36, y + 7.5)
    text(INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11.5)
    doc.text(b.drill ? b.drill.name : 'Gap in the library', M + 36, y + 13.5)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    text(INK2)
    lines.forEach((l, k) => doc.text(l, M + 36, y + 19 + k * 4.6))
    text(CLAY)
    vars.forEach((v, k) => doc.text(`> ${v}`, M + 36, y + 19 + lines.length * 4.6 + k * 4.8))
    start += b.minutes
    y += h + 4
  })

  // Players (group) or skill map (one player), if there is room; otherwise on a new page.
  const ensure = (need: number) => {
    if (y + need > 278) {
      footer()
      doc.addPage()
      fill(PAPER)
      doc.rect(0, 0, W, 297, 'F')
      y = 20
    }
  }
  const footer = () => {
    draw(LINE)
    doc.setLineWidth(0.25)
    doc.line(M, 284, W - M, 284)
    text(MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.text('Made with Padel Assistant from the coach’s own notes and drills.', M, 289)
    doc.text('Vamos!', W - M, 289, { align: 'right' })
  }

  if (p.players?.length) {
    ensure(16 + p.players.length * 8)
    y += 4
    text(COURT2)
    doc.setFont('courier', 'bold')
    doc.setFontSize(7.5)
    doc.text('EACH PLAYER', M, y)
    y += 4
    p.players.forEach((pl) => {
      draw(LINE)
      doc.line(M, y, W - M, y)
      text(INK)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(pl.name, M, y + 5.5)
      doc.setFont('helvetica', 'normal')
      text(INK2)
      doc.text(doc.splitTextToSize(pl.focus, 100)[0], M + 50, y + 5.5)
      text(MUTED)
      doc.text(pl.pack, W - M, y + 5.5, { align: 'right' })
      y += 8
    })
  } else if (p.skills && Object.keys(p.skills).length) {
    const rows = Object.entries(p.skills) as [SkillId, { start: number; now: number }][]
    ensure(16 + rows.length * 7)
    y += 4
    text(COURT2)
    doc.setFont('courier', 'bold')
    doc.setFontSize(7.5)
    doc.text('SKILL MAP · 1–5 · THE LINE IS WHERE THEY STARTED', M, y)
    y += 6
    rows.forEach(([k, v]) => {
      text(INK)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.text(skillName(k), M, y + 3)
      const bx = M + 32
      const bw = W - 2 * M - 46
      fill(PAPER2)
      doc.roundedRect(bx, y, bw, 3.6, 1.8, 1.8, 'F')
      const n = Math.max(1, Math.round((v.now / 5) * 12))
      for (let s = 0; s < n; s++) {
        fill(FADE[8 + s])
        doc.rect(bx + (bw / 12) * s, y, bw / 12 + 0.2, 3.6, 'F')
      }
      fill(INK)
      doc.rect(bx + (v.start / 5) * bw - 0.3, y - 1, 0.6, 5.6, 'F')
      text(INK)
      doc.setFont('courier', 'bold')
      doc.text(v.now.toFixed(1), W - M, y + 3, { align: 'right' })
      y += 7
    })
  }
  footer()

  const safe = p.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
  doc.save(`plan-${safe}-${new Date().toISOString().slice(0, 10)}.pdf`)
}

// Not used for colour yet: kept so every brand colour is defined in one place.
export const PDF_COLOURS = { CLAYSOFT }
