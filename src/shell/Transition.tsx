import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, type Location } from 'react-router-dom'
import { gsap } from 'gsap'
import { REDUCED, steam } from '../lib/fx'
import { sfx } from '../ui/sound'

/**
 * Roller-drum transition: a compactor drum rolls across the stage; behind it the new view is revealed
 * like a fresh mat, with steam. Both views stay mounted during the sweep.
 */
export function RollerRoutes({ render }: { render: (loc: Location) => ReactNode }) {
  const location = useLocation()
  const [shown, setShown] = useState<Location>(location)
  const [incoming, setIncoming] = useState<Location | null>(null)
  const inRef = useRef<HTMLDivElement>(null)
  const roller = useRef<HTMLDivElement>(null)
  const keyOf = (l: Location) => l.pathname

  useEffect(() => {
    if (keyOf(location) === keyOf(shown)) { setShown(location); return }
    setIncoming(location)
  }, [location.pathname])

  useLayoutEffect(() => {
    if (!incoming) return
    const el = inRef.current, r = roller.current, stage = document.getElementById('stage')
    if (!el || !r || !stage) { setShown(incoming); setIncoming(null); return }
    const finish = () => { el.style.clipPath = ''; r.classList.remove('on'); setShown(incoming); setIncoming(null) }
    if (REDUCED) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, onComplete: finish }); return }
    const W = stage.clientWidth, rect = stage.getBoundingClientRect()
    r.classList.add('on'); sfx.rumble()
    const o = { p: 0 }
    let last = 0
    const tw = gsap.to(o, {
      p: 1, duration: 0.8, ease: 'power2.inOut',
      onUpdate() {
        const x = W * o.p
        el.style.clipPath = `inset(0 ${100 - o.p * 100}% 0 0)`
        r.style.transform = `translateX(${x - 120}px)`
        const now = performance.now()
        if (now - last > 50) { last = now; steam(rect.left + x - 60, rect.top + Math.random() * rect.height, 2) }
      },
      onComplete: finish,
    })
    return () => { tw.kill() }
  }, [incoming])

  return (
    <>
      {(incoming ? [shown, incoming] : [shown]).map((l, k) => {
        const isIn = k === 1
        return (
          <div key={keyOf(l)} ref={isIn ? inRef : undefined} className={`view ${isIn ? 'entering' : ''}`}
            style={isIn ? { clipPath: 'inset(0 100% 0 0)' } : incoming ? { pointerEvents: 'none' } : undefined}>
            {render(l)}
          </div>
        )
      })}
      <div className="roller" ref={roller} aria-hidden="true"><div className="steam" /><div className="yoke" /><div className="drum" /></div>
    </>
  )
}
