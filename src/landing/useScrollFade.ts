import { useEffect } from 'react'
import { hexToOklab, mixLab, oklabToRgb } from '../shared/color'

/*
 * The page has one background, and it fades as you scroll. Each section says which ground it
 * wants (data-bg, data-fg). Around each boundary the page mixes, in OKLab, from one section's
 * ground into the next one's, so one colour never snaps into another.
 */
export function useScrollFade(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const sections = Array.from(el.querySelectorAll<HTMLElement>('[data-bg]'))
    const labs = sections.map((s) => ({ bg: hexToOklab(s.dataset.bg!), fg: hexToOklab(s.dataset.fg ?? '#16201c') }))
    let raf = 0

    const paint = () => {
      raf = 0
      const vh = window.innerHeight
      const probe = vh * 0.5
      const zone = vh * 0.4 // the fade spans 40% of the screen, centred on each boundary
      const tops = sections.map((s) => s.getBoundingClientRect().top)
      let i = 0
      for (let k = 0; k < tops.length; k++) if (tops[k] <= probe) i = k
      let from = i
      let to = i
      let t = 0
      if (i + 1 < tops.length && tops[i + 1] - probe < zone / 2) {
        to = i + 1
        t = 0.5 - (tops[i + 1] - probe) / zone
      } else if (i > 0 && probe - tops[i] < zone / 2) {
        from = i - 1
        t = 0.5 + (probe - tops[i]) / zone
      }
      t = Math.min(1, Math.max(0, t))
      t = t * t * (3 - 2 * t)
      const bg = oklabToRgb(mixLab(labs[from].bg, labs[to].bg, t))
      const fg = oklabToRgb(mixLab(labs[from].fg, labs[to].fg, t))
      el.style.setProperty('--page-bg', bg)
      el.style.setProperty('--page-fg', fg)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [root])
}

/* Adds .is-in to every [data-reveal] element the first time it scrolls into view. */
export function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
    el.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [root])
}
