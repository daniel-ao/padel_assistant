import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Arrow = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const Mic = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
  </svg>
)
export const Check = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
export const Home = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M4 11l8-6.5 8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
  </svg>
)
export const People = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.8-3.2 3-4.8 5.5-4.8s4.7 1.6 5.5 4.8" />
    <circle cx="16.8" cy="9.3" r="2.5" />
    <path d="M16 14.7c2.2 0 3.9 1.3 4.5 3.8" />
  </svg>
)
export const ListIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M9 6.5h11M9 12h11M9 17.5h11" />
    <circle cx="4.8" cy="6.5" r="1" fill="currentColor" />
    <circle cx="4.8" cy="12" r="1" fill="currentColor" />
    <circle cx="4.8" cy="17.5" r="1" fill="currentColor" />
  </svg>
)
export const Racket = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <ellipse cx="10" cy="9" rx="6" ry="6.5" transform="rotate(-35 10 9)" />
    <path d="M14 13.5l5.5 6.5" />
    <circle cx="8.5" cy="7.5" r=".6" fill="currentColor" />
    <circle cx="11" cy="9.5" r=".6" fill="currentColor" />
    <circle cx="8" cy="10.5" r=".6" fill="currentColor" />
  </svg>
)
export const Back = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
export const Send = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M4 12l16-7-6 16-3-7z" />
  </svg>
)
export const Wifi = ({ off, ...p }: P & { off?: boolean }) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 15.8a5 5 0 0 1 6.8 0" />
    <circle cx="12" cy="19" r="1" fill="currentColor" />
    {off && <path d="M3 3l18 18" />}
  </svg>
)
export const Pause = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M9 6v12M15 6v12" />
  </svg>
)
export const Play = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p} aria-hidden="true">
    <path d="M8 5.5v13l10.5-6.5z" />
  </svg>
)
