// The mark: a padel ball whose two seams are also two sound waves, because the product listens.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="var(--ball)" />
      <path d="M7.5 10.5c6.2 4.6 6.2 14.4 0 19M32.5 10.5c-6.2 4.6-6.2 14.4 0 19" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 16.5v7M20 14v12M23 16.5v7" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <LogoMark size={30} />
      <span className="wordmark__text">
        Padel <em>Assistant</em>
      </span>
    </span>
  )
}
