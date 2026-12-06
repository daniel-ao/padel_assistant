import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Arrow } from './icons'

type Props = {
  to?: string
  href?: string
  onClick?: () => void
  variant?: 'dark' | 'light' | 'ghost'
  children: ReactNode
  arrow?: boolean
}

export function Button({ to, href, onClick, variant = 'dark', children, arrow = true }: Props) {
  const cls = `btn ${variant === 'light' ? 'btn--light' : variant === 'ghost' ? 'btn--ghost' : ''}`
  const inner = (
    <>
      <span>{children}</span>
      {arrow && variant !== 'ghost' && (
        <span className="btn__disc">
          <Arrow />
        </span>
      )}
    </>
  )
  if (to) return <Link className={cls} to={to}>{inner}</Link>
  if (href) return <a className={cls} href={href}>{inner}</a>
  return <button type="button" className={cls} onClick={onClick}>{inner}</button>
}
