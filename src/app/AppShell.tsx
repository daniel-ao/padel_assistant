import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Back, Home, ListIcon, People, Racket } from '../shared/icons'
import { LogoMark } from '../shared/Logo'
import { StoreProvider } from './store'
import './app.css'

export function AppShell() {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F7F5EF')
  }, [])
  return (
    <StoreProvider>
      <div className="app-stage">
        <aside className="app-stage__aside">
          <Link to="/" className="app-stage__back">
            <Back /> Back to the site
          </Link>
          <p className="app-stage__title">
            The demo app, <em>with sample trainees.</em>
          </p>
          <p className="app-stage__note">
            Hold the yellow button to record. Your voice only drives the animation for now: each recording plays one of three
            sample notes (Sophie, Karim, Group B) until transcription is connected.
          </p>
        </aside>
        <div className="app">
          <Outlet />
          <TabBar />
        </div>
      </div>
    </StoreProvider>
  )
}

function TabBar() {
  const tabs = [
    { to: '/app', label: 'Home', icon: <Home />, end: true },
    { to: '/app/plan', label: 'Plan', icon: <ListIcon /> },
    { to: '/app/trainees', label: 'Trainees', icon: <People /> },
    { to: '/app/drills', label: 'Drills', icon: <Racket /> },
  ]
  return (
    <nav className="tabbar" aria-label="App">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `tabbar__item ${isActive ? 'is-on' : ''}`}>
          {t.icon}
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function Screen({ title, eyebrow, back, children, action }: { title?: ReactNode; eyebrow?: string; back?: boolean; children: ReactNode; action?: ReactNode }) {
  const nav = useNavigate()
  return (
    <div className="screen">
      <header className="screen__top">
        {back ? (
          <button className="icon-btn" onClick={() => nav(-1)} aria-label="Back">
            <Back />
          </button>
        ) : (
          <LogoMark size={28} />
        )}
        <Clock />
        {action ?? <span style={{ width: 40 }} />}
      </header>
      {eyebrow && <p className="screen__eyebrow">{eyebrow}</p>}
      {title && <h1 className="screen__title">{title}</h1>}
      {children}
    </div>
  )
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return <span className="screen__clock">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
}

export function Toast({ text }: { text: string | null }) {
  return (
    <div className={`toast ${text ? 'is-on' : ''}`} role="status" aria-live="polite">
      {text}
    </div>
  )
}

export function useToast() {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    if (!text) return
    const id = setTimeout(() => setText(null), 2600)
    return () => clearTimeout(id)
  }, [text])
  return [text, setText] as const
}
